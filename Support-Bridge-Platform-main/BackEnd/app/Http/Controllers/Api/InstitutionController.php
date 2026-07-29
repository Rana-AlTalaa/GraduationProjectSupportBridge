<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Institution;
use App\Models\User;
use App\Support\Audit;
use App\Support\AccountStatusNotifier;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class InstitutionController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Institution::query()
                ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
                ->paginate($request->integer('per_page', 15))
        );
    }

    public function show(Institution $institution)
    {
        return response()->json($institution->load(['owner', 'representatives.user', 'projects', 'documents']));
    }

    public function store(Request $request)
    {
        $validated = $this->validatedPayload($request);

        $institution = DB::transaction(function () use ($request, $validated): Institution {
            $owner = null;

            if (! empty($validated['owner_email'])) {
                $owner = User::create([
                    'name' => $validated['owner_name'] ?? $validated['name'],
                    'email' => $validated['owner_email'],
                    'phone' => $validated['phone'] ?? null,
                    'role' => User::ROLE_INSTITUTION_ADMIN,
                    'status' => $this->ownerStatus($validated['status'] ?? 'pending'),
                    'password' => $validated['password'] ?? 'password',
                ]);
            }

            $institution = Institution::create([
                'owner_user_id' => $owner?->id,
                'name' => $validated['name'],
                'license_number' => $validated['license_number'] ?? null,
                'email' => $validated['email'] ?? $validated['owner_email'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'city' => $validated['city'] ?? null,
                'address' => $validated['address'] ?? null,
                'status' => $validated['status'] ?? 'pending',
                'approved_at' => ($validated['status'] ?? null) === 'active' ? now() : null,
            ]);

            $owner?->update(['institution_id' => $institution->id]);
            $this->storeInstitutionDocument($institution, $request->file('logo_image'), 'institution_logo');
            $this->storeInstitutionDocument($institution, $request->file('work_license_image'), 'work_license');
            $this->storeInstitutionDocument($institution, $request->file('commercial_register_image'), 'commercial_register');

            Audit::record($request, 'institution.created', $institution);

            return $institution;
        });

        return response()->json($institution->load(['owner', 'documents']), 201);
    }

    public function update(Request $request, Institution $institution)
    {
        $previousStatus = $institution->status;
        $validated = $this->validatedPayload($request, $institution);

        DB::transaction(function () use ($request, $institution, $validated): void {
            $institution->update([
                'name' => $validated['name'],
                'license_number' => $validated['license_number'] ?? null,
                'email' => $validated['email'] ?? $validated['owner_email'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'city' => $validated['city'] ?? null,
                'address' => $validated['address'] ?? null,
                'status' => $validated['status'] ?? $institution->status,
                'approved_at' => ($validated['status'] ?? $institution->status) === 'active'
                    ? ($institution->approved_at ?? now())
                    : $institution->approved_at,
            ]);

            if ($institution->owner) {
                $ownerPayload = [
                    'name' => $validated['owner_name'] ?? $validated['name'],
                    'email' => $validated['owner_email'] ?? $institution->owner->email,
                    'phone' => $validated['phone'] ?? $institution->owner->phone,
                    'status' => $this->ownerStatus($validated['status'] ?? $institution->status),
                ];


                $institution->owner->update($ownerPayload);
            }

            $this->storeInstitutionDocument($institution, $request->file('logo_image'), 'institution_logo');
            $this->storeInstitutionDocument($institution, $request->file('work_license_image'), 'work_license');
            $this->storeInstitutionDocument($institution, $request->file('commercial_register_image'), 'commercial_register');

            Audit::record($request, 'institution.updated', $institution);
        });

        $institution = $institution->fresh(['owner', 'representatives.user', 'projects', 'documents']);

        if ($institution->status !== $previousStatus) {
            AccountStatusNotifier::notify($institution->owner, 'المؤسسة', $institution->status);
        }

        return response()->json($institution);
    }

    public function updateOwn(Request $request)
    {
        $institution = Institution::with('owner')->findOrFail($request->user()->institution_id);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'established_at' => ['nullable', 'date', 'before_or_equal:today'],
            'description' => ['nullable', 'string', 'max:3000'],
            'work_fields' => ['nullable', 'array', 'max:20'],
            'work_fields.*' => ['string', 'max:100'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('users', 'email')->ignore($institution->owner_user_id)],
            'phone' => ['nullable', 'string', 'max:50'],
            'alternative_phone' => ['nullable', 'string', 'max:50', 'different:phone'],
            'website' => ['nullable', 'url', 'max:255'],
            'social_links' => ['nullable', 'array'],
            'social_links.*' => ['nullable', 'string', 'max:255'],
            'governorate' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'district' => ['nullable', 'string', 'max:150'],
            'street' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'logo_image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);
        DB::transaction(function () use ($request, $institution, $validated): void {
            $institution->update(collect($validated)->except('logo_image')->all());
            $institution->owner?->update([
                'email' => $validated['email'] ?? $institution->owner->email,
                'phone' => $validated['phone'] ?? $institution->owner->phone,
            ]);
            $this->storeInstitutionDocument($institution, $request->file('logo_image'), 'institution_logo');
            Audit::record($request, 'institution.profile_updated', $institution);
        });
        return response()->json([
            'message' => 'تم تحديث إعدادات المؤسسة بنجاح.',
            'institution' => $institution->fresh(['owner', 'documents']),
        ]);
    }
    public function destroy(Request $request, Institution $institution)
    {
        DB::transaction(function () use ($request, $institution): void {
            $owner = $institution->owner;

            Audit::record($request, 'institution.deleted', $institution, [
                'institution_id' => $institution->id,
            ]);

            $institution->delete();
            $owner?->delete();
        });

        return response()->noContent();
    }

    public function approve(Request $request, Institution $institution)
    {
        $institution->update([
            'status' => 'active',
            'approved_at' => now(),
        ]);

        $institution->owner?->update(['status' => 'active']);

        Audit::record($request, 'institution.approved', $institution);
        AccountStatusNotifier::notify($institution->owner, 'المؤسسة', $institution->status);

        return response()->json($institution);
    }

    public function suspend(Request $request, Institution $institution)
    {
        $institution->update(['status' => 'suspended']);
        $institution->owner?->update(['status' => 'suspended']);
        $institution->projects()->where('status', 'active')->update(['status' => 'frozen']);

        Audit::record($request, 'institution.suspended', $institution);
        AccountStatusNotifier::notify($institution->owner, 'المؤسسة', $institution->status);

        return response()->json($institution);
    }

    public function updateStatus(Request $request, Institution $institution)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,active,suspended'],
        ]);

        DB::transaction(function () use ($request, $institution, $validated): void {
            $status = $validated['status'];

            $institution->update([
                'status' => $status,
                'approved_at' => $status === 'active'
                    ? ($institution->approved_at ?? now())
                    : $institution->approved_at,
            ]);
            $institution->owner?->update(['status' => $this->ownerStatus($status)]);

            if ($status === 'suspended') {
                $institution->projects()->where('status', 'active')->update(['status' => 'frozen']);
            }

            Audit::record($request, 'institution.status_updated', $institution, [
                'status' => $status,
            ]);
        });

        $institution = $institution->fresh(['owner']);
        AccountStatusNotifier::notify($institution->owner, 'المؤسسة', $institution->status);

        return response()->json($institution);
    }

    private function validatedPayload(Request $request, ?Institution $institution = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'license_number' => [
                'nullable',
                'string',
                'max:100',
                Rule::unique('institutions', 'license_number')->ignore($institution?->id),
            ],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'city' => ['nullable', 'string', 'max:100'],
            'address' => ['nullable', 'string', 'max:1000'],
            'status' => ['nullable', 'in:pending,active,suspended'],
            'owner_name' => ['nullable', 'string', 'max:255'],
            'owner_email' => [
                $institution ? 'nullable' : 'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($institution?->owner_user_id),
            ],
            'password' => [$institution ? 'prohibited' : 'required', 'string', 'min:8'],
            'logo_image' => ['nullable', 'file', 'mimetypes:image/jpeg,image/png,image/webp', 'max:5120'],
            'work_license_image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:20480'],
            'commercial_register_image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:20480'],
        ]);
    }

    private function storeInstitutionDocument(
        Institution $institution,
        ?UploadedFile $file,
        string $type
    ): void {
        if ($file === null) {
            return;
        }

        $path = $file->store("institution-documents/{$institution->id}", 'public');

        $institution->documents()->create([
            'type' => $type,
            'path' => Storage::url($path),
            'status' => 'pending',
        ]);
    }

    private function ownerStatus(string $institutionStatus): string
    {
        return match ($institutionStatus) {
            'active' => 'active',
            'suspended' => 'suspended',
            default => 'pending',
        };
    }
}
