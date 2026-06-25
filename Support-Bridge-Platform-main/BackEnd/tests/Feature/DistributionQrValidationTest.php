<?php

namespace Tests\Feature;

use App\Models\AidProject;
use App\Models\Beneficiary;
use App\Models\Institution;
use App\Models\Representative;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DistributionQrValidationTest extends TestCase
{
    use RefreshDatabase;

    public function test_failed_qr_validation_logs_beneficiary_when_qr_resolves(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-DIST',
            'email' => 'association@example.test',
            'phone' => '0591000000',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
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

        $project = AidProject::create([
            'institution_id' => $institution->id,
            'representative_id' => $representative->id,
            'name' => 'Food Project',
            'code' => 'DIST-2026-001',
            'type' => 'food',
            'target_region' => 'Gaza',
            'distribution_quantity' => 1,
            'status' => 'active',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'full_name' => 'Pending Beneficiary',
            'national_id' => '123456789',
            'phone' => '0591234567',
            'date_of_birth' => '1990-01-01',
            'gender' => 'male',
            'family_size' => 4,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'submitted',
        ]);

        $token = (string) Str::uuid();

        $beneficiary->qrCode()->create([
            'token' => $token,
            'active' => true,
        ]);

        Sanctum::actingAs($representativeUser);

        $this->postJson('/api/distributions/validate-qr', [
            'project_id' => $project->id,
            'qr_token' => $token,
            'device_session' => 'field-device-1',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('reason', 'beneficiary_not_platform_verified');

        $this->assertDatabaseHas('distribution_attempts', [
            'aid_project_id' => $project->id,
            'beneficiary_id' => $beneficiary->id,
            'representative_id' => $representative->id,
            'qr_token' => $token,
            'result' => 'failed',
            'reason' => 'beneficiary_not_platform_verified',
            'device_session' => 'field-device-1',
        ]);
    }

    public function test_distribution_confirmation_creates_beneficiary_notification(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-DIST-NOTIFY',
            'email' => 'association-notify@example.test',
            'phone' => '0591000001',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $representativeUser = User::create([
            'name' => 'Representative',
            'email' => 'representative-notify@example.test',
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

        $beneficiaryUser = User::create([
            'name' => 'Beneficiary',
            'email' => 'beneficiary-notify@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $beneficiaryUser->id,
            'full_name' => 'Verified Beneficiary',
            'national_id' => '987654321',
            'phone' => '0597654321',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 4,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'platform_verified',
        ]);

        $project = AidProject::create([
            'institution_id' => $institution->id,
            'representative_id' => $representative->id,
            'name' => 'Food Notification Project',
            'code' => 'DIST-2026-NOTIFY',
            'type' => 'food',
            'target_region' => 'Gaza',
            'distribution_quantity' => 1,
            'status' => 'active',
        ]);

        $project->assignments()->create([
            'beneficiary_id' => $beneficiary->id,
            'status' => 'eligible',
        ]);

        $token = (string) Str::uuid();

        $beneficiary->qrCode()->create([
            'token' => $token,
            'active' => true,
        ]);

        Sanctum::actingAs($representativeUser);

        $this->postJson('/api/distributions/confirm', [
            'project_id' => $project->id,
            'qr_token' => $token,
            'device_session' => 'field-device-2',
        ])
            ->assertCreated()
            ->assertJsonPath('confirmed', true)
            ->assertJsonPath('beneficiary.id', $beneficiary->id)
            ->assertJsonPath('project.id', $project->id);

        $this->assertDatabaseHas('notifications', [
            'user_id' => $beneficiaryUser->id,
            'type' => 'distribution_confirmation',
            'title' => 'Distribution confirmed',
        ]);

        $this->assertDatabaseHas('aid_projects', [
            'id' => $project->id,
            'status' => 'completed',
        ]);
    }

    public function test_project_remains_active_until_all_assigned_beneficiaries_are_distributed(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-DIST-PARTIAL',
            'email' => 'association-partial@example.test',
            'phone' => '0591000003',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $representativeUser = User::create([
            'name' => 'Representative',
            'email' => 'representative-partial@example.test',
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

        $firstBeneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'full_name' => 'First Beneficiary',
            'national_id' => '333333333',
            'phone' => '0593333333',
            'date_of_birth' => '1990-01-01',
            'gender' => 'male',
            'family_size' => 2,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'platform_verified',
        ]);

        $secondBeneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'full_name' => 'Second Beneficiary',
            'national_id' => '444444444',
            'phone' => '0594444444',
            'date_of_birth' => '1992-01-01',
            'gender' => 'female',
            'family_size' => 5,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'large_family',
            'status' => 'platform_verified',
        ]);

        $project = AidProject::create([
            'institution_id' => $institution->id,
            'representative_id' => $representative->id,
            'name' => 'Partial Project',
            'code' => 'DIST-2026-PARTIAL',
            'type' => 'food',
            'target_region' => 'Gaza',
            'distribution_quantity' => 1,
            'status' => 'active',
        ]);

        $project->assignments()->create([
            'beneficiary_id' => $firstBeneficiary->id,
            'status' => 'eligible',
        ]);

        $project->assignments()->create([
            'beneficiary_id' => $secondBeneficiary->id,
            'status' => 'eligible',
        ]);

        $token = (string) Str::uuid();

        $firstBeneficiary->qrCode()->create([
            'token' => $token,
            'active' => true,
        ]);

        Sanctum::actingAs($representativeUser);

        $this->postJson('/api/distributions/confirm', [
            'project_id' => $project->id,
            'qr_token' => $token,
            'device_session' => 'field-device-4',
        ])->assertCreated();

        $this->assertDatabaseHas('aid_projects', [
            'id' => $project->id,
            'status' => 'active',
        ]);
    }

    public function test_delegate_scan_rejects_qr_for_different_selected_beneficiary(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-DIST-MISMATCH',
            'email' => 'association-mismatch@example.test',
            'phone' => '0591000002',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $representativeUser = User::create([
            'name' => 'Representative',
            'email' => 'representative-mismatch@example.test',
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

        $expectedBeneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'full_name' => 'Expected Beneficiary',
            'national_id' => '111111111',
            'phone' => '0591111111',
            'date_of_birth' => '1990-01-01',
            'gender' => 'male',
            'family_size' => 4,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'platform_verified',
        ]);

        $scannedBeneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'full_name' => 'Scanned Beneficiary',
            'national_id' => '222222222',
            'phone' => '0592222222',
            'date_of_birth' => '1991-01-01',
            'gender' => 'female',
            'family_size' => 3,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'large_family',
            'status' => 'platform_verified',
        ]);

        $project = AidProject::create([
            'institution_id' => $institution->id,
            'representative_id' => $representative->id,
            'name' => 'Mismatch Project',
            'code' => 'DIST-2026-MISMATCH',
            'type' => 'food',
            'target_region' => 'Gaza',
            'distribution_quantity' => 1,
            'status' => 'active',
        ]);

        $project->assignments()->create([
            'beneficiary_id' => $expectedBeneficiary->id,
            'status' => 'eligible',
        ]);

        $project->assignments()->create([
            'beneficiary_id' => $scannedBeneficiary->id,
            'status' => 'eligible',
        ]);

        $scannedToken = (string) Str::uuid();

        $scannedBeneficiary->qrCode()->create([
            'token' => $scannedToken,
            'active' => true,
        ]);

        Sanctum::actingAs($representativeUser);

        $this->postJson('/api/distributions/validate-qr', [
            'project_id' => $project->id,
            'beneficiary_id' => $expectedBeneficiary->id,
            'qr_token' => $scannedToken,
            'device_session' => 'field-device-3',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('reason', 'beneficiary_mismatch');

        $this->assertDatabaseHas('distribution_attempts', [
            'aid_project_id' => $project->id,
            'beneficiary_id' => $scannedBeneficiary->id,
            'representative_id' => $representative->id,
            'qr_token' => $scannedToken,
            'result' => 'failed',
            'reason' => 'beneficiary_mismatch',
            'device_session' => 'field-device-3',
        ]);
    }
}
