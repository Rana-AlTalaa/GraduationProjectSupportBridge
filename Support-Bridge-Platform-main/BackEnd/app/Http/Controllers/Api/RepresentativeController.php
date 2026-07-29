<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Representative;
use App\Models\User;
use App\Support\Audit;
use App\Support\AccountStatusNotifier;
use App\Support\OtpCodeResolver;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class RepresentativeController extends Controller
{
    public function index(Request $request)
    {
        $query = Representative::query()->with(['user', 'institution']);

        if ($request->user()->role !== User::ROLE_PLATFORM_ADMIN) {
            $query->where('institution_id', $request->user()->institution_id);
        }

        if ($request->filled('search')) {
            $search = trim($request->string('search')->toString());
            $query->where(function ($condition) use ($search): void {
                $condition
                    ->where('national_id', 'like', '%'.$search.'%')
                    ->orWhere('region', 'like', '%'.$search.'%')
                    ->orWhereHas('user', function ($userQuery) use ($search): void {
                        $userQuery
                            ->where('name', 'like', '%'.$search.'%')
                            ->orWhere('email', 'like', '%'.$search.'%')
                            ->orWhere('phone', 'like', '%'.$search.'%');
                    });
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('region')) {
            $query->where('region', $request->string('region'));
        }

        return response()->json(
            $query->latest()->paginate($request->integer('per_page', 15))->withQueryString()
        );
    }

    public function store(Request $request)
    {
        $validated = $this->validatedPayload($request);

        $institutionId = $request->user()->role === User::ROLE_PLATFORM_ADMIN
            ? ($validated['institution_id'] ?? null)
            : $request->user()->institution_id;

        if (! $institutionId) {
            abort(403, 'حساب مسؤول المؤسسة غير مرتبط بمؤسسة.');
        }

        $representative = DB::transaction(function () use ($validated, $institutionId, $request) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'role' => User::ROLE_REPRESENTATIVE,
                'status' => $validated['user_status'] ?? 'active',
                'institution_id' => $institutionId,
                'password' => $validated['national_id'],
                'must_change_password' => true,
            ]);

            $representative = Representative::create([
                'user_id' => $user->id,
                'institution_id' => $institutionId,
                'national_id' => $validated['national_id'],
                'region' => $validated['region'] ?? null,
                'status' => $validated['status'] ?? 'available',
                'otp_code' => $validated['otp_code'] ?? null,
            ]);

            Audit::record($request, 'representative.created', $representative);

            return $representative;
        });

        return response()->json($this->serializeRepresentative($representative->load(['user', 'institution'])), 201);
    }

    public function show(Request $request, Representative $representative)
    {
        $this->authorizeInstitutionAccess($request, $representative);

        return response()->json(
            $this->serializeRepresentative($representative->load(['user', 'institution', 'projects']))
        );
    }

    public function update(Request $request, Representative $representative)
    {
        $this->authorizeInstitutionAccess($request, $representative);
        $previousStatus = $representative->status;

        $validated = $this->validatedPayload($request, $representative);
        $institutionId = $request->user()->role === User::ROLE_PLATFORM_ADMIN
            ? ($validated['institution_id'] ?? $representative->institution_id)
            : $representative->institution_id;

        DB::transaction(function () use ($request, $representative, $validated, $institutionId): void {
            $representativePayload = [
                'institution_id' => $institutionId,
                'national_id' => $validated['national_id'],
                'region' => $validated['region'] ?? null,
                'status' => $validated['status'] ?? $representative->status,
            ];

            if (array_key_exists('otp_code', $validated)) {
                $representativePayload['otp_code'] = $validated['otp_code'];
            }

            $representative->update($representativePayload);

            $userPayload = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'status' => $validated['user_status'] ?? $representative->user?->status ?? 'active',
                'institution_id' => $institutionId,
            ];


            $representative->user?->update($userPayload);

            Audit::record($request, 'representative.updated', $representative);
        });

        $representative = $representative->fresh(['user', 'institution']);

        if ($representative->status !== $previousStatus) {
            AccountStatusNotifier::notify($representative->user, 'حساب المندوب', $representative->status);
        }

        return response()->json($this->serializeRepresentative($representative));
    }

    public function updateOtp(Request $request, Representative $representative)
    {
        $this->authorizeInstitutionAccess($request, $representative);

        $validated = $request->validate([
            'otp_code' => ['required', 'digits:5'],
        ]);

        $representative->update([
            'otp_code' => $validated['otp_code'],
        ]);

        Audit::record($request, 'representative.otp_updated', $representative, [
            'representative_id' => $representative->id,
        ]);

        return response()->json(
            $this->serializeRepresentative($representative->fresh(['user', 'institution']))
        );
    }

    public function updateStatus(Request $request, Representative $representative)
    {
        $this->authorizeInstitutionAccess($request, $representative);

        $validated = $request->validate([
            'status' => ['required', 'in:available,busy,suspended'],
        ]);

        DB::transaction(function () use ($request, $representative, $validated): void {
            $representative->update(['status' => $validated['status']]);
            $representative->user?->update([
                'status' => $validated['status'] === 'suspended' ? 'suspended' : 'active',
            ]);

            Audit::record($request, 'representative.status_updated', $representative, [
                'status' => $validated['status'],
            ]);
        });

        $representative = $representative->fresh(['user', 'institution']);
        AccountStatusNotifier::notify($representative->user, 'حساب المندوب', $representative->status);

        return response()->json($this->serializeRepresentative($representative));
    }

    public function destroy(Request $request, Representative $representative)
    {
        $this->authorizeInstitutionAccess($request, $representative);

        DB::transaction(function () use ($request, $representative): void {
            $user = $representative->user;

            Audit::record($request, 'representative.deleted', $representative, [
                'representative_id' => $representative->id,
            ]);

            $representative->delete();
            $user?->delete();
        });

        return response()->noContent();
    }

    private function validatedPayload(Request $request, ?Representative $representative = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                Rule::unique('users', 'email')->ignore($representative?->user_id),
            ],
            'phone' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('users', 'phone')->ignore($representative?->user_id),
            ],
            'national_id' => [
                'required',
                'digits:9',
                Rule::unique('representatives', 'national_id')->ignore($representative?->id),
            ],
            'institution_id' => ['nullable', 'exists:institutions,id'],
            'region' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:available,busy,suspended'],
            'user_status' => ['nullable', 'in:active,pending,suspended'],
            'otp_code' => ['nullable', 'digits:5'],
        ]);
    }

    private function authorizeInstitutionAccess(Request $request, Representative $representative): void
    {
        if ($request->user()->role === User::ROLE_PLATFORM_ADMIN) {
            return;
        }

        abort_if($representative->institution_id !== $request->user()->institution_id, 403);
    }

    private function serializeRepresentative(Representative $representative): array
    {
        return array_merge($representative->toArray(), [
            'otp_code' => OtpCodeResolver::forRepresentative($representative),
            'has_custom_otp' => filled($representative->getAttribute('otp_code')),
        ]);
    }
}
