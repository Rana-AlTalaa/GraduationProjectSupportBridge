<?php

namespace Tests\Feature;

use App\Models\Beneficiary;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BeneficiaryCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_beneficiary_registration_stores_user_and_beneficiary_columns_correctly(): void
    {
        $response = $this->postJson('/api/auth/register/beneficiary', [
            'full_name' => 'Nola Holden',
            'email' => 'nola@example.test',
            'password' => 'password',
            'national_id' => '123456789',
            'phone' => '0591234500',
            'date_of_birth' => '1999-05-31',
            'gender' => 'female',
            'family_size' => 6,
            'address' => 'Gaza',
            'geographic_location' => 'middle_area',
            'humanitarian_condition' => 'partial_damage',
            'household_information' => [
                'marital_status' => 'married',
            ],
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('user.email', 'nola@example.test')
            ->assertJsonPath('beneficiary.national_id', '123456789');

        $this->assertDatabaseHas('users', [
            'email' => 'nola@example.test',
            'role' => User::ROLE_BENEFICIARY,
        ]);

        $this->assertDatabaseHas('beneficiaries', [
            'national_id' => '123456789',
            'full_name' => 'Nola Holden',
        ]);
    }

    public function test_platform_admin_can_create_read_update_and_delete_beneficiary(): void
    {
        Sanctum::actingAs(User::create([
            'name' => 'Admin',
            'email' => 'admin@example.test',
            'role' => User::ROLE_PLATFORM_ADMIN,
            'status' => 'active',
            'password' => 'password',
        ]));

        $payload = [
            'full_name' => 'Test Beneficiary',
            'email' => 'beneficiary@example.test',
            'national_id' => '123456789',
            'phone' => '0591234567',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 3,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'submitted',
        ];

        $createResponse = $this->postJson('/api/beneficiaries', $payload)
            ->assertCreated()
            ->assertJsonPath('full_name', 'Test Beneficiary')
            ->assertJsonPath('user.email', 'beneficiary@example.test')
            ->assertJsonPath('household.family_size', 3);

        $beneficiaryId = $createResponse->json('id');
        $beneficiaryUser = User::where('email', 'beneficiary@example.test')->firstOrFail();

        $this->assertTrue(Hash::check('123456789', $beneficiaryUser->password));

        $this->getJson("/api/beneficiaries/{$beneficiaryId}")
            ->assertOk()
            ->assertJsonPath('id', $beneficiaryId);

        $this->putJson("/api/beneficiaries/{$beneficiaryId}", [
            ...$payload,
            'full_name' => 'Updated Beneficiary',
            'email' => 'updated-beneficiary@example.test',
            'phone' => '0591234568',
            'family_size' => 4,
            'status' => 'platform_verified',
        ])
            ->assertOk()
            ->assertJsonPath('full_name', 'Updated Beneficiary')
            ->assertJsonPath('user.email', 'updated-beneficiary@example.test')
            ->assertJsonPath('household.family_size', 4);

        $this->deleteJson("/api/beneficiaries/{$beneficiaryId}")
            ->assertNoContent();

        $this->assertDatabaseMissing('beneficiaries', [
            'id' => $beneficiaryId,
        ]);

        $this->assertDatabaseMissing('users', [
            'email' => 'updated-beneficiary@example.test',
        ]);
    }

    public function test_beneficiary_cannot_read_another_beneficiary(): void
    {
        $owner = User::create([
            'name' => 'Owner',
            'email' => 'owner@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $otherUser = User::create([
            'name' => 'Other',
            'email' => 'other@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => '3a0b5e8a-3a2d-4a43-a809-a2a4f14b9291',
            'user_id' => $otherUser->id,
            'full_name' => 'Other Beneficiary',
            'national_id' => '987654321',
            'phone' => '0597654321',
            'date_of_birth' => '1990-01-01',
            'gender' => 'male',
            'family_size' => 1,
            'address' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'submitted',
        ]);

        Sanctum::actingAs($owner);

        $this->getJson("/api/beneficiaries/{$beneficiary->id}")
            ->assertForbidden();
    }
}
