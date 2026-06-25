<?php

namespace Tests\Feature;

use App\Models\Institution;
use App\Models\Representative;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class RepresentativeOtpManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_institution_admin_can_assign_otp_to_own_representative_and_it_is_used_for_login(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-OTP-MGMT',
            'email' => 'association@example.test',
            'phone' => '0591000000',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $admin = User::create([
            'name' => 'Association Admin',
            'email' => 'admin@association.test',
            'role' => User::ROLE_INSTITUTION_ADMIN,
            'status' => 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        $representativeUser = User::create([
            'name' => 'Representative',
            'email' => 'representative@example.test',
            'role' => User::ROLE_REPRESENTATIVE,
            'status' => 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        $representative = Representative::create([
            'user_id' => $representativeUser->id,
            'institution_id' => $institution->id,
            'region' => 'Gaza',
            'status' => 'available',
        ]);

        Sanctum::actingAs($admin);

        $this->patchJson("/api/representatives/{$representative->id}/otp", [
            'otp_code' => '24680',
        ])
            ->assertOk()
            ->assertJsonPath('otp_code', '24680')
            ->assertJsonPath('has_custom_otp', true);

        $this->postJson('/api/auth/verify-otp', [
            'email' => 'representative@example.test',
            'otp' => '12345',
            'purpose' => 'login',
        ])->assertUnauthorized();

        $this->postJson('/api/auth/resend-otp', [
            'email' => 'representative@example.test',
        ])
            ->assertOk()
            ->assertJsonPath('demo_otp', '24680');

        $this->postJson('/api/auth/verify-otp', [
            'email' => 'representative@example.test',
            'otp' => '24680',
            'purpose' => 'login',
        ])
            ->assertOk()
            ->assertJsonPath('user.role', User::ROLE_REPRESENTATIVE)
            ->assertJsonPath('user.email', 'representative@example.test')
            ->assertJsonStructure(['token']);
    }

    public function test_institution_admin_cannot_assign_otp_to_other_institution_representative(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-OTP-ONE',
            'email' => 'association@example.test',
            'phone' => '0591000000',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $otherInstitution = Institution::create([
            'name' => 'Other Association',
            'license_number' => 'LIC-OTP-TWO',
            'email' => 'other@example.test',
            'phone' => '0591000001',
            'city' => 'Rafah',
            'address' => 'Rafah',
            'status' => 'active',
        ]);

        $admin = User::create([
            'name' => 'Association Admin',
            'email' => 'admin@association.test',
            'role' => User::ROLE_INSTITUTION_ADMIN,
            'status' => 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        $representativeUser = User::create([
            'name' => 'Other Representative',
            'email' => 'other.representative@example.test',
            'role' => User::ROLE_REPRESENTATIVE,
            'status' => 'active',
            'institution_id' => $otherInstitution->id,
            'password' => 'password',
        ]);

        $representative = Representative::create([
            'user_id' => $representativeUser->id,
            'institution_id' => $otherInstitution->id,
            'region' => 'Rafah',
            'status' => 'available',
        ]);

        Sanctum::actingAs($admin);

        $this->patchJson("/api/representatives/{$representative->id}/otp", [
            'otp_code' => '24680',
        ])->assertForbidden();

        $this->assertDatabaseMissing('representatives', [
            'id' => $representative->id,
            'otp_code' => '24680',
        ]);
    }
}
