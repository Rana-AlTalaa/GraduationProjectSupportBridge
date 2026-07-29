<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Beneficiary;
use App\Models\Document;
use App\Models\Household;
use App\Models\User;
use App\Support\Audit;
use App\Support\AccountStatusNotifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class BeneficiaryController extends Controller
{
    public function index(Request $request)
    {
        $query = Beneficiary::query()->with(['household', 'qrCode']);

        if ($request->user()->role === User::ROLE_BENEFICIARY) {
            $query->where('user_id', $request->user()->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('region')) {
            $query->where('geographic_location', $request->string('region'));
        }

        if ($request->filled('marital_status')) {
            $query->where('household_information->marital_status', $request->string('marital_status'));
        }

        if ($request->filled('disease')) {
            $disease = $request->string('disease')->toString();
            $query->where(function ($condition) use ($disease): void {
                $condition
                    ->where('household_information->disease_type', $disease)
                    ->orWhereHas('familyMembers', fn ($members) => $members->where('disease_type', $disease));
            });
        }

        if ($request->filled('disability')) {
            $disability = $request->string('disability')->toString();
            $query->where(function ($condition) use ($disability): void {
                $condition
                    ->where('household_information->disability_type', $disability)
                    ->orWhereHas('familyMembers', fn ($members) => $members->where('disability_type', $disability));
            });
        }

        if ($request->filled('housing')) {
            $query->where('household_information->current_housing_type', $request->string('housing'));
        }

        if ($request->filled('family_size')) {
            match ($request->string('family_size')->toString()) {
                '1-3' => $query->whereBetween('family_size', [1, 3]),
                '4-6' => $query->whereBetween('family_size', [4, 6]),
                '7+' => $query->where('family_size', '>=', 7),
                default => null,
            };
        }

        if ($request->filled('age_group')) {
            $today = now();
            match ($request->string('age_group')->toString()) {
                '0-5' => $query->whereBetween('date_of_birth', [$today->copy()->subYears(6)->addDay(), $today]),
                '6-17' => $query->whereBetween('date_of_birth', [$today->copy()->subYears(18)->addDay(), $today->copy()->subYears(6)]),
                '18-59' => $query->whereBetween('date_of_birth', [$today->copy()->subYears(60)->addDay(), $today->copy()->subYears(18)]),
                '60+' => $query->where('date_of_birth', '<=', $today->copy()->subYears(60)),
                default => null,
            };
        }

        return response()->json($query->paginate($request->integer('per_page', 15)));
    }

    public function store(Request $request)
    {
        $validated = $this->validatedPayload($request);

        $beneficiary = DB::transaction(function () use ($request, $validated): Beneficiary {
            $user = User::create([
                'name' => $validated['full_name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'],
                'role' => User::ROLE_BENEFICIARY,
                'status' => $validated['user_status'] ?? 'active',
                'password' => $validated['national_id'] ?? $validated['passport_number'],
            ]);

            $household = Household::create([
                'code' => $validated['household_code'] ?? 'HH-'.Str::upper(Str::random(10)),
                'address' => $validated['address'],
                'geographic_location' => $validated['geographic_location'] ?? null,
                'family_size' => $validated['family_size'],
                'metadata' => $validated['household_metadata'] ?? null,
            ]);

            $beneficiary = Beneficiary::create([
                ...collect($validated)->only([
                    'full_name',
                    'national_id',
                    'passport_number',
                    'phone',
                    'date_of_birth',
                    'gender',
                    'family_size',
                    'address',
                    'geographic_location',
                    'humanitarian_condition',
                    'household_information',
                    'status',
                    'rejection_reason',
                ])->all(),
                'uuid' => (string) Str::uuid(),
                'user_id' => $user->id,
                'household_id' => $household->id,
                'submitted_at' => now(),
            ]);

            $beneficiary->qrCode()->create([
                'token' => (string) Str::uuid(),
                'active' => true,
            ]);

            Audit::record($request, 'beneficiary.created', $beneficiary);

            return $beneficiary;
        });

        return response()->json($beneficiary->load(['user', 'household', 'qrCode']), 201);
    }

    public function show(Request $request, Beneficiary $beneficiary)
    {
        if ($request->user()->role === User::ROLE_BENEFICIARY && $beneficiary->user_id !== $request->user()->id) {
            abort(403);
        }

        if ($request->user()->role === User::ROLE_REPRESENTATIVE) {
            $representativeId = $request->user()->representative?->id;
            $isAssigned = $beneficiary->assignments()
                ->whereHas('project', fn ($query) => $query->where('representative_id', $representativeId))
                ->exists();

            abort_unless($representativeId && $isAssigned, 403);
        }
        $beneficiary->load(['user', 'household', 'documents', 'qrCode', 'assignments']);

        $payload = $beneficiary->toArray();
        $documents = $beneficiary->documents;

        $payload['documents'] = $documents
            ->sortByDesc('created_at')
            ->values()
            ->map(fn (Document $document): array => $this->documentPayload($request, $document));

        return response()->json($payload);
    }

    public function myQrCode(Request $request)
    {
        $beneficiary = Beneficiary::with('qrCode')
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        if (! $beneficiary->qrCode || ! $beneficiary->qrCode->active) {
            return response()->json(['message' => 'لم يتم العثور على رمز QR فعال.'], 404);
        }

        return response()->json([
            'token' => $beneficiary->qrCode->token,
            'active' => $beneficiary->qrCode->active,
            'expires_at' => $beneficiary->qrCode->expires_at,
            'status' => $beneficiary->status,
        ]);
    }

    public function update(Request $request, Beneficiary $beneficiary)
    {
        $previousStatus = $beneficiary->status;

        if ($request->user()->role === User::ROLE_BENEFICIARY && $beneficiary->user_id !== $request->user()->id) {
            abort(403);
        }

        $validated = $this->validatedPayload($request, $beneficiary);

        DB::transaction(function () use ($request, $beneficiary, $validated): void {
            $beneficiary->fill(collect($validated)->only([
                'full_name',
                'national_id',
                'passport_number',
                'phone',
                'date_of_birth',
                'gender',
                'family_size',
                'address',
                'geographic_location',
                'humanitarian_condition',
                'household_information',
                'status',
                'rejection_reason',
            ])->all())->save();

            $beneficiary->household?->update([
                'address' => $validated['address'],
                'geographic_location' => $validated['geographic_location'] ?? null,
                'family_size' => $validated['family_size'],
                'metadata' => $validated['household_metadata'] ?? $beneficiary->household?->metadata,
            ]);

            $userPayload = [
                'name' => $validated['full_name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'],
                'status' => $validated['user_status'] ?? $beneficiary->user?->status ?? 'active',
            ];


            $beneficiary->user?->update($userPayload);

            Audit::record($request, 'beneficiary.updated', $beneficiary);
        });

        $beneficiary = $beneficiary->fresh(['user', 'household', 'qrCode']);

        if ($beneficiary->status !== $previousStatus) {
            AccountStatusNotifier::notify($beneficiary->user, 'حساب المستفيد', $beneficiary->status);
        }

        return response()->json($beneficiary);
    }

    public function destroy(Request $request, Beneficiary $beneficiary)
    {
        if ($request->user()->role === User::ROLE_BENEFICIARY && $beneficiary->user_id !== $request->user()->id) {
            abort(403);
        }

        DB::transaction(function () use ($request, $beneficiary): void {
            $user = $beneficiary->user;
            $household = $beneficiary->household;

            Audit::record($request, 'beneficiary.deleted', $beneficiary, [
                'beneficiary_id' => $beneficiary->id,
            ]);

            $beneficiary->delete();
            $user?->delete();

            if ($household && ! $household->beneficiaries()->exists()) {
                $household->delete();
            }
        });

        return response()->noContent();
    }

    public function updateStatus(Request $request, Beneficiary $beneficiary)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:ngo_verified,platform_verified,rejected,suspended'],
            'rejection_reason' => ['nullable', 'string'],
        ]);

        if ($validated['status'] === 'ngo_verified') {
            $beneficiary->ngo_verified_at = now();
        }

        if ($validated['status'] === 'platform_verified') {
            $beneficiary->platform_verified_at = now();
        }

        $beneficiary->fill($validated)->save();

        Audit::record($request, 'beneficiary.status_updated', $beneficiary, [
            'status' => $beneficiary->status,
        ]);
        AccountStatusNotifier::notify($beneficiary->user, 'حساب المستفيد', $beneficiary->status);

        return response()->json($beneficiary);
    }

    private function validatedPayload(Request $request, ?Beneficiary $beneficiary = null): array
    {
        $userId = $beneficiary?->user_id;

        return $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                Rule::unique('users', 'email')->ignore($userId),
            ],
            'user_status' => ['nullable', 'in:active,pending,suspended'],
            'national_id' => [
                'required_without:passport_number',
                'string',
                'max:100',
                Rule::unique('beneficiaries', 'national_id')->ignore($beneficiary?->id),
            ],
            'passport_number' => [
                'nullable',
                'string',
                'max:100',
                Rule::unique('beneficiaries', 'passport_number')->ignore($beneficiary?->id),
            ],
            'phone' => [
                'required',
                'string',
                'max:50',
                Rule::unique('users', 'phone')->ignore($userId),
                Rule::unique('beneficiaries', 'phone')->ignore($beneficiary?->id),
            ],
            'date_of_birth' => ['required', 'date', 'before_or_equal:today'],
            'gender' => ['required', 'string', 'max:50'],
            'family_size' => ['required', 'integer', 'min:1'],
            'address' => ['required', 'string', 'max:255'],
            'geographic_location' => ['nullable', 'string', 'max:255'],
            'humanitarian_condition' => ['required', 'string', 'max:255'],
            'household_information' => ['nullable', 'array'],
            'household_metadata' => ['nullable', 'array'],
            'household_code' => [
                'nullable',
                'string',
                'max:100',
                Rule::unique('households', 'code')->ignore($beneficiary?->household_id),
            ],
            'status' => ['nullable', 'in:draft,submitted,ngo_verified,platform_verified,rejected,suspended'],
            'rejection_reason' => ['nullable', 'string'],
        ]);
    }

    private function documentPayload(Request $request, Document $document): array
    {
        $document->loadMissing('familyMember');
        $extension = strtolower(pathinfo($document->path, PATHINFO_EXTENSION));

        return [
            'id' => $document->id,
            'type' => $document->type,
            'owner_type' => $document->family_member_id ? 'family_member' : 'beneficiary',
            'family_member_id' => $document->family_member_id,
            'family_member_name' => $document->familyMember?->full_name,
            'name' => basename($document->path),
            'path' => $document->path,
            'file_url' => $this->publicUrl($request, $document->path),
            'status' => $document->status,
            'badge' => $this->documentStatusLabel($document->status),
            'color' => $this->documentStatusColor($document->status),
            'uploaded_at' => optional($document->created_at)->toDateTimeString(),
            'verified_at' => optional($document->verified_at)->toDateTimeString(),
            'is_image' => in_array($extension, ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tif', 'tiff', 'avif', 'heic', 'heif'], true),
            'is_pdf' => $extension === 'pdf',
        ];
    }

    private function publicUrl(Request $request, string $path): string
    {
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        return rtrim($request->getSchemeAndHttpHost(), '/').'/'.ltrim($path, '/');
    }

    private function documentStatusLabel(string $status): string
    {
        return match ($status) {
            'approved' => 'تم الرفع',
            'rejected' => 'مرفوض',
            default => 'جاري المراجعة',
        };
    }

    private function documentStatusColor(string $status): string
    {
        return match ($status) {
            'approved' => 'bg-green-500',
            'rejected' => 'bg-red-500',
            default => 'bg-orange-500',
        };
    }
}
