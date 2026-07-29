<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\OtpCodeMail;
use App\Models\Beneficiary;
use App\Models\Document;
use App\Models\Household;
use App\Models\Institution;
use App\Models\OtpVerification;
use App\Models\User;
use App\Support\Audit;
use App\Support\OtpCodeResolver;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function registerBeneficiary(Request $request)
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'national_id' => ['required_without:passport_number', 'string', 'max:100', 'unique:beneficiaries,national_id'],
            'passport_number' => ['nullable', 'string', 'max:100', 'unique:beneficiaries,passport_number'],
            'phone' => ['required', 'string', 'max:50', 'unique:users,phone', 'unique:beneficiaries,phone'],
            'date_of_birth' => ['required', 'date'],
            'gender' => ['required', 'string', 'max:50'],
            'family_size' => ['required', 'integer', 'min:1'],
            'address' => ['required', 'string'],
            'geographic_location' => ['nullable', 'string'],
            'humanitarian_condition' => ['required', 'string'],
            'household_information' => ['nullable', 'array'],
        ]);

        $result = DB::transaction(function () use ($validated, $request) {
            $user = User::create([
                'name' => $validated['full_name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'],
                'role' => User::ROLE_BENEFICIARY,
                'password' => $validated['password'],
            ]);

            $household = Household::create([
                'code' => 'HH-'.Str::upper(Str::random(10)),
                'address' => $validated['address'],
                'geographic_location' => $validated['geographic_location'] ?? null,
                'family_size' => $validated['family_size'],
                'metadata' => $validated['household_information'] ?? null,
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
                ])->all(),
                'uuid' => (string) Str::uuid(),
                'user_id' => $user->id,
                'household_id' => $household->id,
                'status' => 'submitted',
                'submitted_at' => now(),
            ]);

            $beneficiary->qrCode()->create([
                'token' => (string) Str::uuid(),
                'active' => true,
            ]);

            Audit::record($request, 'beneficiary.registered', $beneficiary);

            return [$user, $beneficiary];
        });

        [$user, $beneficiary] = $result;

        return response()->json([
            'user' => $user,
            'beneficiary' => $beneficiary,
            'token' => $user->createToken('api')->plainTextToken,
        ], 201);
    }

    public function registerInstitution(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'license_number' => ['required', 'string', 'max:100', 'unique:institutions,license_number'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'phone' => ['nullable', 'string', 'max:50', 'unique:users,phone'],
            'city' => ['nullable', 'string', 'max:100'],
            'address' => ['nullable', 'string'],
            'commercial_register_image' => ['required', 'file', 'mimetypes:image/jpeg,image/png,image/webp', 'max:5120'],
            'logo_image' => ['required', 'file', 'mimetypes:image/jpeg,image/png,image/webp', 'max:5120'],
            'work_license_image' => ['required', 'file', 'mimetypes:image/jpeg,image/png,image/webp', 'max:5120'],
        ], [
            'commercial_register_image.required' => 'يرجى رفع صورة السجل التجاري.',
            'commercial_register_image.mimetypes' => 'صورة السجل التجاري يجب أن تكون بصيغة JPG أو PNG أو WEBP.',
            'commercial_register_image.max' => 'حجم صورة السجل التجاري يجب ألا يتجاوز 5MB.',
            'logo_image.required' => 'يرجى رفع شعار المؤسسة.',
            'logo_image.mimetypes' => 'الشعار يجب أن يكون بصيغة JPG أو PNG أو WEBP.',
            'logo_image.max' => 'حجم الشعار يجب ألا يتجاوز 5MB.',
            'work_license_image.required' => 'يرجى رفع صورة رخصة العمل.',
            'work_license_image.mimetypes' => 'صورة رخصة العمل يجب أن تكون بصيغة JPG أو PNG أو WEBP.',
            'work_license_image.max' => 'حجم صورة رخصة العمل يجب ألا يتجاوز 5MB.',
        ]);

        $result = DB::transaction(function () use ($validated, $request) {
            $documentPaths = [
                'commercial_register_image_path' => Storage::url($validated['commercial_register_image']->store('institution-documents/commercial-registers', 'public')),
                'logo_image_path' => Storage::url($validated['logo_image']->store('institution-documents/logos', 'public')),
                'work_license_image_path' => Storage::url($validated['work_license_image']->store('institution-documents/work-licenses', 'public')),
            ];

            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'role' => User::ROLE_INSTITUTION_ADMIN,
                'status' => 'pending',
                'password' => $validated['password'],
            ]);

            $institution = Institution::create([
                'owner_user_id' => $user->id,
                'name' => $validated['name'],
                'license_number' => $validated['license_number'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'city' => $validated['city'] ?? null,
                'address' => $validated['address'] ?? null,
                ...$documentPaths,
                'status' => 'pending',
            ]);

            $user->update(['institution_id' => $institution->id]);

            $this->storeInstitutionDocument(
                $institution,
                $request->file('logo_image'),
                'institution_logo'
            );
            $this->storeInstitutionDocument(
                $institution,
                $request->file('work_license_image'),
                'work_license'
            );
            $this->storeInstitutionDocument(
                $institution,
                $request->file('commercial_register_image'),
                'commercial_register'
            );

            Audit::record($request, 'institution.registered', $institution);

            return [$user, $institution];
        });

        [$user, $institution] = $result;

        return response()->json([
            'user' => $this->userPayload($request, $user->fresh('institution.documents')),
            'institution' => $this->institutionPayload($request, $institution->load('documents')),
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::whereRaw('LOWER(email) = ?', [strtolower($validated['email'])])->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            Audit::record($request, 'auth.login_failed', $user, [
                'email' => $validated['email'],
                'reason' => 'invalid_credentials',
            ]);

            return response()->json(['message' => 'بيانات تسجيل الدخول غير صحيحة.'], 422);
        }

        if ($user->status !== 'active') {
            Audit::record($request, 'auth.login_failed', $user, [
                'email' => $validated['email'],
                'reason' => 'inactive_account',
            ]);

            return response()->json(['message' => 'الحساب غير فعال.'], 403);
        }

        $isSeededUser = app()->environment('local') && str_ends_with(strtolower($user->email), '.local');

        if ($isSeededUser) {
            $user->loadMissing([
                'institution.documents',
                'representative.institution.documents',
                'beneficiary.household',
            ]);

            Audit::record($request, 'auth.login', $user, ['otp_bypassed' => true, 'seeded_user' => true]);

            return response()->json([
                'user' => $this->userPayload($request, $user),
                'token' => $user->createToken('api')->plainTextToken,
                'requires_otp' => false,
            ]);
        }
        OtpVerification::query()
            ->where('user_id', $user->id)
            ->where('purpose', 'login')
            ->whereNull('verified_at')
            ->update(['verified_at' => now()]);

        $isLocalDemo = app()->environment('local') && str_ends_with(strtolower($user->email), '.local');
        $code = $isLocalDemo
            ? OtpCodeResolver::forUserEmail($user->email)
            : str_pad((string) random_int(0, 99999), 5, '0', STR_PAD_LEFT);
        $verification = OtpVerification::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'phone' => $user->phone,
            'code' => Hash::make($code),
            'purpose' => 'login',
            'expires_at' => now()->addMinutes(10),
        ]);

        if (! $isLocalDemo) {
            try {
                Mail::to($user->email)->send(new OtpCodeMail($code, 'login'));
            } catch (\Throwable $exception) {
                $verification->delete();
                report($exception);

                return response()->json([
                    'message' => 'تعذر إرسال رمز التحقق إلى البريد الإلكتروني. حاول مرة أخرى.',
                ], 503);
            }
        }

        Audit::record($request, 'auth.otp_sent', $user, ['purpose' => 'login']);

        return response()->json([
            'message' => 'تم إرسال رمز التحقق إلى بريدك الإلكتروني.',
            'requires_otp' => true,
            'email' => $user->email,
            'expires_in' => 600,
            'demo_otp' => $isLocalDemo ? $code : null,
        ]);
    }
    public function forgotPassword(Request $request)
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string'],
        ]);

        $user = User::query()
            ->where('email', $validated['identifier'])
            ->orWhere('phone', $validated['identifier'])
            ->first();

        if (! $user) {
            return response()->json(['message' => 'لم يتم العثور على الحساب.'], 404);
        }

        $status = Password::sendResetLink(['email' => $user->email]);

        if ($status !== Password::RESET_LINK_SENT) {
            throw ValidationException::withMessages([
                'identifier' => [__($status)],
            ]);
        }

        Audit::record($request, 'auth.password_reset_requested');

        return response()->json([
            'message' => 'تم إرسال تعليمات إعادة تعيين كلمة المرور.',
        ]);
    }

    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $status = Password::reset(
            $validated,
            function (User $user, string $password) {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'email' => [__($status)],
            ]);
        }

        Audit::record($request, 'auth.password_reset_completed');

        return response()->json([
            'message' => 'تمت إعادة تعيين كلمة المرور بنجاح.',
        ]);
    }

    public function verifyOtp(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'otp' => ['required', 'digits:5'],
            'purpose' => ['nullable', 'string', 'in:login,password_reset'],
        ]);

        $purpose = $validated['purpose'] ?? 'login';
        $user = User::whereRaw('LOWER(email) = ?', [strtolower($validated['email'])])->first();

        if (! $user) {
            return response()->json(['message' => 'رمز التحقق غير صحيح.'], 401);
        }

        $verification = OtpVerification::query()
            ->where('user_id', $user->id)
            ->where('purpose', $purpose)
            ->whereNull('verified_at')
            ->latest('id')
            ->first();

        if (! $verification || $verification->expires_at->isPast()) {
            return response()->json(['message' => 'انتهت صلاحية رمز التحقق.'], 410);
        }

        if (! Hash::check($validated['otp'], $verification->code)) {
            return response()->json(['message' => 'رمز التحقق غير صحيح.'], 401);
        }

        $verification->update(['verified_at' => now()]);
        Audit::record($request, 'auth.otp_verified', $user, ['purpose' => $purpose]);

        if ($purpose !== 'login') {
            return response()->json(['message' => 'تم التحقق من الرمز بنجاح.']);
        }

        if ($user->status !== 'active') {
            return response()->json(['message' => 'الحساب غير فعال.'], 403);
        }

        $user->loadMissing([
            'institution.documents',
            'representative.institution.documents',
            'beneficiary.household',
        ]);

        return response()->json([
            'message' => 'تم التحقق من الرمز بنجاح.',
            'user' => $this->userPayload($request, $user),
            'token' => $user->createToken('api')->plainTextToken,
        ]);
    }

    public function resendOtp(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'purpose' => ['nullable', 'string', 'in:login,password_reset'],
        ]);

        $purpose = $validated['purpose'] ?? 'login';
        $demoCode = null;
        $user = User::whereRaw('LOWER(email) = ?', [strtolower($validated['email'])])->first();

        if ($user && $user->status === 'active') {
            OtpVerification::query()
                ->where('user_id', $user->id)
                ->where('purpose', $purpose)
                ->whereNull('verified_at')
                ->update(['verified_at' => now()]);

            $isLocalDemo = app()->environment('local') && str_ends_with(strtolower($user->email), '.local');
            $code = $isLocalDemo
                ? OtpCodeResolver::forUserEmail($user->email)
                : str_pad((string) random_int(0, 99999), 5, '0', STR_PAD_LEFT);
            $demoCode = $isLocalDemo ? $code : null;
            $verification = OtpVerification::create([
                'user_id' => $user->id,
                'email' => $user->email,
                'phone' => $user->phone,
                'code' => Hash::make($code),
                'purpose' => $purpose,
                'expires_at' => now()->addMinutes(10),
            ]);

            try {
                Mail::to($user->email)->send(new OtpCodeMail($code, $purpose));
            } catch (\Throwable $exception) {
                $verification->delete();
                throw $exception;
            }

            Audit::record($request, 'auth.otp_sent', $user, ['purpose' => $purpose]);
        }

        return response()->json([
            ...($demoCode ? ['demo_otp' => $demoCode] : []),
            'message' => 'إذا كان الحساب موجودًا، فقد تم إرسال رمز التحقق.',
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();

        $user->loadMissing([
            'institution.documents',
            'representative.institution.documents',
            'beneficiary.household',
        ]);

        return response()->json(['user' => $this->userPayload($request, $user)]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'email', 'unique:users,email,'.$user->id],
            'bio' => ['nullable', 'string'],
            'current_password' => ['required_with:new_password', 'string'],
            'new_password' => ['nullable', 'string', 'min:8', 'confirmed'],
        ]);

        if (! empty($validated['current_password']) && ! empty($validated['new_password'])) {
            if (! Hash::check($validated['current_password'], $user->password)) {
                throw ValidationException::withMessages([
                    'current_password' => ['كلمة المرور الحالية غير صحيحة.'],
                ]);
            }

            if (Hash::check($validated['new_password'], $user->password)) {
                throw ValidationException::withMessages([
                    'new_password' => ['يجب أن تكون كلمة المرور الجديدة مختلفة عن الحالية.'],
                ]);
            }

            if (Hash::check($validated['new_password'], $user->password)) {
                throw ValidationException::withMessages([
                    'new_password' => ['يجب أن تكون كلمة المرور الجديدة مختلفة عن الحالية.'],
                ]);
            }
            $user->password = Hash::make($validated['new_password']);
            $user->must_change_password = false;
        }

        if (isset($validated['name'])) {
            $user->name = $validated['name'];
        }
        if (isset($validated['email'])) {
            $user->email = $validated['email'];
        }
        if (array_key_exists('bio', $validated)) {
            $user->bio = $validated['bio'];
        }

        $user->save();

        Audit::record($request, 'auth.profile_updated');

        return response()->json([
            'message' => 'تم تحديث البيانات بنجاح.',
            'user' => $this->userPayload($request, $user),
        ]);
    }

    public function changeInitialPassword(Request $request)
    {
        $user = $request->user();

        abort_unless(
            $user->role === User::ROLE_REPRESENTATIVE && $user->must_change_password,
            403,
            'لا يوجد تغيير إلزامي لكلمة المرور.'
        );

        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'new_password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        if (! Hash::check($validated['current_password'], $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['كلمة المرور الحالية غير صحيحة.'],
            ]);
        }

        if (Hash::check($validated['new_password'], $user->password)) {
            throw ValidationException::withMessages([
                'new_password' => ['يجب اختيار كلمة مرور مختلفة عن كلمة المرور الأولية.'],
            ]);
        }

        $user->forceFill([
            'password' => Hash::make($validated['new_password']),
            'must_change_password' => false,
        ])->save();

        Audit::record($request, 'auth.initial_password_changed', $user);

        return response()->json([
            'message' => 'تم تغيير كلمة المرور بنجاح.',
            'user' => $this->userPayload($request, $user),
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();
        Audit::record($request, 'auth.logout');

        return response()->json(['message' => 'تم تسجيل الخروج بنجاح.']);
    }

    private function userPayload(Request $request, User $user): array
    {
        $payload = $user->toArray();

        if ($user->relationLoaded('institution') && $user->institution) {
            $payload['institution'] = $this->institutionPayload($request, $user->institution);
        }

        if ($user->relationLoaded('representative') && $user->representative) {
            $payload['representative'] = $user->representative->toArray();

            if ($user->representative->relationLoaded('institution') && $user->representative->institution) {
                $payload['representative']['institution'] = $this->institutionPayload($request, $user->representative->institution);
            }
        }

        return $payload;
    }

    private function institutionPayload(Request $request, Institution $institution): array
    {
        return [
            ...$institution->toArray(),
            'commercial_register_image_url' => $this->publicUrl($request, $institution->commercial_register_image_path),
            'logo_image_url' => $this->publicUrl($request, $institution->logo_image_path),
            'work_license_image_url' => $this->publicUrl($request, $institution->work_license_image_path),
        ];
    }

    private function publicUrl(Request $request, ?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        return rtrim($request->getSchemeAndHttpHost(), '/').'/'.ltrim($path, '/');
    }

    private function storeInstitutionDocument(
        Institution $institution,
        ?UploadedFile $file,
        string $type
    ): ?Document {
        if ($file === null) {
            return null;
        }

        $path = $file->store("institution-documents/{$institution->id}", 'public');

        return $institution->documents()->create([
            'type' => $type,
            'path' => Storage::url($path),
            'status' => 'pending',
        ]);
    }
}
