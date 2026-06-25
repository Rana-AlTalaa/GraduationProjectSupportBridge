<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Beneficiary;
use App\Models\Document;
use App\Models\FamilyMember;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class FamilyMemberController extends Controller
{
    public function index(Request $request)
    {
        $beneficiary = $this->beneficiaryFor($request);

        return response()->json([
            'profile' => $this->profilePayload($beneficiary),
            'statistics' => $this->statisticsPayload($beneficiary),
            'members' => $beneficiary->familyMembers
                ->sortBy('created_at')
                ->values()
                ->map(fn (FamilyMember $member): array => $this->memberPayload($member)),
        ]);
    }

    public function store(Request $request)
    {
        $beneficiary = $this->beneficiaryFor($request);

        if (! $beneficiary->canAddFamilyMembers()) {
            throw ValidationException::withMessages([
                'family_size' => ['لا يمكن إضافة أفراد أكثر من العدد الكلي المحدد للأسرة.'],
            ]);
        }

        $validated = $this->validated($request);

        $member = $beneficiary->familyMembers()->create($validated);

        return response()->json($this->memberPayload($member), 201);
    }

    public function show(Request $request, FamilyMember $familyMember)
    {
        $this->authorizeMember($request, $familyMember);

        return response()->json($this->memberPayload($familyMember->load('documents'), $request));
    }

    public function update(Request $request, FamilyMember $familyMember)
    {
        $this->authorizeMember($request, $familyMember);

        $familyMember->update($this->validated($request, $familyMember));

        return response()->json($this->memberPayload($familyMember->fresh()));
    }

    public function destroy(Request $request, FamilyMember $familyMember)
    {
        $this->authorizeMember($request, $familyMember);

        $familyMember->delete();

        return response()->noContent();
    }

    private function beneficiaryFor(Request $request): Beneficiary
    {
        return Beneficiary::with('familyMembers')
            ->where('user_id', $request->user()->id)
            ->firstOrFail();
    }

    private function authorizeMember(Request $request, FamilyMember $familyMember): Beneficiary
    {
        $beneficiary = $this->beneficiaryFor($request);

        abort_unless($familyMember->beneficiary_id === $beneficiary->id, 403);

        return $beneficiary;
    }

    private function validated(Request $request, ?FamilyMember $familyMember = null): array
    {
        $hasChronicDisease = $request->boolean('has_chronic_disease');
        $hasDisability = $request->boolean('has_disability');

        return $request->validate([
            'full_name' => ['required', 'string', 'min:2', 'max:255'],
            'national_id' => [
                'required',
                'digits:9',
                Rule::unique('family_members', 'national_id')->ignore($familyMember?->id),
            ],
            'email' => ['nullable', 'email', 'max:255'],
            'gender' => ['required', 'string', Rule::in(['male', 'female', 'ذكر', 'أنثى'])],
            'date_of_birth' => ['required', 'date', 'before_or_equal:today'],
            'phone' => ['nullable', 'string', 'regex:/^\d{8,15}$/'],
            'alternative_phone' => ['nullable', 'string', 'regex:/^\d{8,15}$/', 'different:phone'],
            'relation' => ['required', 'string', 'max:50'],
            'has_chronic_disease' => ['required', 'boolean'],
            'disease_type' => [$hasChronicDisease ? 'required' : 'nullable', 'string', 'max:100'],
            'has_disability' => ['required', 'boolean'],
            'disability_type' => [$hasDisability ? 'required' : 'nullable', 'string', 'max:100'],
            'status' => ['nullable', 'string', Rule::in(['complete', 'incomplete'])],
        ]);
    }

    private function profilePayload(Beneficiary $beneficiary): array
    {
        return [
            'full_name' => $beneficiary->full_name,
            'is_verified' => $beneficiary->status === 'platform_verified',
            'declared_family_size' => (int) $beneficiary->family_size,
            'registered_family_members_count' => $beneficiary->registeredFamilyMembersCount(),
            'registered_household_size' => $beneficiary->registeredHouseholdSize(),
            'allowed_additional_members' => $beneficiary->additionalFamilyMembersLimit(),
            'remaining_member_slots' => $beneficiary->remainingFamilyMemberSlots(),
            'can_add_more_members' => $beneficiary->canAddFamilyMembers(),
        ];
    }

    private function statisticsPayload(Beneficiary $beneficiary): array
    {
        $members = $beneficiary->familyMembers;

        return [
            'total_members' => $members->count(),
            'special_cases' => $members
                ->filter(fn (FamilyMember $member): bool => $member->has_chronic_disease || $member->has_disability)
                ->count(),
        ];
    }

    private function memberPayload(FamilyMember $member, ?Request $request = null): array
    {
        $payload = [
            'id' => $member->id,
            'full_name' => $member->full_name,
            'relation' => $member->relation,
            'identity_number' => $member->national_id,
            'national_id' => $member->national_id,
            'email' => $member->email,
            'gender' => $member->gender,
            'date_of_birth' => optional($member->date_of_birth)->toDateString(),
            'birth_date' => optional($member->date_of_birth)->toDateString(),
            'phone' => $member->phone,
            'alternative_phone' => $member->alternative_phone,
            'age' => $member->date_of_birth?->age,
            'health_status' => $this->healthStatus($member),
            'status' => $member->status === 'complete' ? 'مكتمل البيانات' : 'غير مكتمل',
            'raw_status' => $member->status,
            'has_chronic_disease' => $member->has_chronic_disease,
            'disease_type' => $member->disease_type,
            'has_disability' => $member->has_disability,
            'disability_type' => $member->disability_type,
            'has_special_case' => $member->has_chronic_disease || $member->has_disability,
        ];

        if ($request) {
            $payload['documents'] = $member->documents
                ->sortByDesc('created_at')
                ->values()
                ->map(fn (Document $document): array => $this->documentPayload($request, $document));
        }

        return $payload;
    }

    private function documentPayload(Request $request, Document $document): array
    {
        $extension = strtolower(pathinfo($document->path, PATHINFO_EXTENSION));

        return [
            'id' => $document->id,
            'type' => $document->type,
            'owner_type' => 'family_member',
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

    private function healthStatus(FamilyMember $member): string
    {
        if ($member->has_chronic_disease && $member->has_disability) {
            return trim($member->disease_type.' / '.$member->disability_type);
        }

        if ($member->has_chronic_disease) {
            return $member->disease_type ?: 'مرض مزمن';
        }

        if ($member->has_disability) {
            return $member->disability_type ?: 'إعاقة';
        }

        return 'سليم';
    }
}
