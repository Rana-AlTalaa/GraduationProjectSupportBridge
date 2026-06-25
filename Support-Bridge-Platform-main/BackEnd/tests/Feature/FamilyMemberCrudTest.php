<?php

namespace Tests\Feature;

use App\Models\Beneficiary;
use App\Models\FamilyMember;
use App\Models\Household;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FamilyMemberCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_beneficiary_can_create_read_update_and_delete_family_member(): void
    {
        $beneficiary = $this->beneficiary('beneficiary@example.test', '111222333', 2);
        Sanctum::actingAs($beneficiary->user);

        $payload = [
            'full_name' => 'Family Member',
            'national_id' => '222333444',
            'email' => 'member@example.test',
            'gender' => 'female',
            'date_of_birth' => '2014-02-01',
            'phone' => '0591112222',
            'alternative_phone' => '0591113333',
            'relation' => 'إبنة',
            'has_chronic_disease' => false,
            'disease_type' => null,
            'has_disability' => false,
            'disability_type' => null,
            'status' => 'complete',
        ];

        $create = $this->postJson('/api/family-members', $payload)
            ->assertCreated()
            ->assertJsonPath('full_name', 'Family Member')
            ->assertJsonPath('identity_number', '222333444');

        $memberId = $create->json('id');

        $this->getJson('/api/family-members')
            ->assertOk()
            ->assertJsonPath('profile.declared_family_size', 2)
            ->assertJsonPath('profile.registered_household_size', 2)
            ->assertJsonPath('profile.remaining_member_slots', 0)
            ->assertJsonPath('profile.can_add_more_members', false)
            ->assertJsonPath('statistics.total_members', 1)
            ->assertJsonPath('members.0.id', $memberId);

        $this->getJson("/api/family-members/{$memberId}")
            ->assertOk()
            ->assertJsonPath('id', $memberId);

        $this->putJson("/api/family-members/{$memberId}", [
            ...$payload,
            'full_name' => 'Updated Member',
            'national_id' => '222333445',
            'has_chronic_disease' => true,
            'disease_type' => 'سكري',
        ])
            ->assertOk()
            ->assertJsonPath('full_name', 'Updated Member')
            ->assertJsonPath('has_special_case', true);

        $this->deleteJson("/api/family-members/{$memberId}")
            ->assertNoContent();

        $this->assertDatabaseMissing('family_members', [
            'id' => $memberId,
        ]);

        $this->assertDatabaseHas('beneficiaries', [
            'id' => $beneficiary->id,
            'family_size' => 2,
        ]);
    }

    public function test_beneficiary_cannot_add_more_family_members_than_declared_family_size(): void
    {
        $beneficiary = $this->beneficiary('capacity@example.test', '777888999', 2);
        Sanctum::actingAs($beneficiary->user);

        $payload = [
            'full_name' => 'First Member',
            'national_id' => '222333444',
            'email' => 'first.member@example.test',
            'gender' => 'female',
            'date_of_birth' => '2014-02-01',
            'phone' => '0591112222',
            'alternative_phone' => '0591113333',
            'relation' => 'Ø¥Ø¨Ù†Ø©',
            'has_chronic_disease' => false,
            'disease_type' => null,
            'has_disability' => false,
            'disability_type' => null,
            'status' => 'complete',
        ];

        $this->postJson('/api/family-members', $payload)
            ->assertCreated();

        $this->postJson('/api/family-members', [
            ...$payload,
            'full_name' => 'Second Member',
            'national_id' => '222333445',
            'email' => 'second.member@example.test',
            'phone' => '0591114444',
            'alternative_phone' => '0591115555',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['family_size']);

        $this->assertDatabaseCount('family_members', 1);
        $this->assertDatabaseHas('beneficiaries', [
            'id' => $beneficiary->id,
            'family_size' => 2,
        ]);
    }

    public function test_beneficiary_cannot_access_another_family_member(): void
    {
        $owner = $this->beneficiary('owner@example.test', '123123123');
        $other = $this->beneficiary('other@example.test', '321321321');

        $member = FamilyMember::create([
            'beneficiary_id' => $other->id,
            'full_name' => 'Other Member',
            'national_id' => '444555666',
            'gender' => 'male',
            'date_of_birth' => '2012-01-01',
            'relation' => 'ابن',
            'has_chronic_disease' => false,
            'has_disability' => false,
            'status' => 'complete',
        ]);

        Sanctum::actingAs($owner->user);

        $this->getJson("/api/family-members/{$member->id}")
            ->assertForbidden();
    }

    public function test_family_member_details_include_member_documents(): void
    {
        $beneficiary = $this->beneficiary('document-member@example.test', '555666777');
        $member = FamilyMember::create([
            'beneficiary_id' => $beneficiary->id,
            'full_name' => 'Documented Member',
            'national_id' => '999888777',
            'gender' => 'female',
            'date_of_birth' => '2012-01-01',
            'relation' => 'إبنة',
            'has_chronic_disease' => false,
            'has_disability' => false,
            'status' => 'complete',
        ]);

        $beneficiary->documents()->create([
            'family_member_id' => $member->id,
            'type' => 'family_member_identity_document',
            'path' => "/storage/beneficiary-documents/{$beneficiary->id}/family-members/{$member->id}/id.png",
            'status' => 'pending',
        ]);

        Sanctum::actingAs($beneficiary->user);

        $this->getJson("/api/family-members/{$member->id}")
            ->assertOk()
            ->assertJsonPath('documents.0.type', 'family_member_identity_document')
            ->assertJsonPath('documents.0.family_member_id', $member->id)
            ->assertJsonPath('documents.0.is_image', true);
    }

    private function beneficiary(
        string $email = 'beneficiary@example.test',
        string $nationalId = '111222333',
        int $familySize = 1
    ): Beneficiary {
        $user = User::create([
            'name' => 'Beneficiary',
            'email' => $email,
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $household = Household::create([
            'code' => 'HH-'.Str::upper(Str::random(8)),
            'address' => 'Gaza',
            'family_size' => $familySize,
        ]);

        return Beneficiary::create([
            'uuid' => (string) Str::uuid(),
            'user_id' => $user->id,
            'household_id' => $household->id,
            'full_name' => 'Beneficiary',
            'national_id' => $nationalId,
            'phone' => '059'.random_int(1000000, 9999999),
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => $familySize,
            'address' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'submitted',
        ]);
    }
}
