<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Beneficiary;
use App\Models\AidDistribution;
use App\Models\Institution;
use App\Models\Representative;
use App\Models\AidProject;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AidProjectCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_institution_admin_can_create_project_with_selected_beneficiaries(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-100',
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

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'full_name' => 'Eligible Beneficiary',
            'national_id' => '123456789',
            'phone' => '0591234567',
            'date_of_birth' => '1990-01-01',
            'gender' => 'male',
            'family_size' => 4,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'platform_verified',
        ]);

        Sanctum::actingAs($admin);

        $response = $this->postJson('/api/aid-projects', [
            'name' => 'Food Project',
            'code' => 'FOOD-2026-001',
            'type' => 'food',
            'description' => 'Food parcels',
            'target_region' => 'Gaza',
            'distribution_quantity' => 2,
            'representative_id' => $representative->id,
            'beneficiary_ids' => [$beneficiary->id],
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('code', 'FOOD-2026-001')
            ->assertJsonCount(1, 'assignments');

        $this->assertDatabaseHas('aid_projects', [
            'code' => 'FOOD-2026-001',
            'type' => 'food',
            'distribution_quantity' => 2,
        ]);

        $this->assertDatabaseHas('aid_assignments', [
            'beneficiary_id' => $beneficiary->id,
            'status' => 'eligible',
        ]);
    }

    public function test_project_assignment_appears_in_beneficiary_aid_pages_before_distribution(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-101',
            'email' => 'association-aid-page@example.test',
            'phone' => '0591000001',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $admin = User::create([
            'name' => 'Association Admin',
            'email' => 'admin-aid-page@association.test',
            'role' => User::ROLE_INSTITUTION_ADMIN,
            'status' => 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        $representativeUser = User::create([
            'name' => 'Representative',
            'email' => 'representative-aid-page@example.test',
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
            'email' => 'beneficiary-aid-page@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $beneficiaryUser->id,
            'full_name' => 'Eligible Beneficiary',
            'national_id' => '223456789',
            'phone' => '0591234568',
            'date_of_birth' => '1990-01-01',
            'gender' => 'male',
            'family_size' => 4,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'platform_verified',
        ]);

        Sanctum::actingAs($admin);

        $this->postJson('/api/aid-projects', [
            'name' => 'Pending Food Project',
            'code' => 'FOOD-2026-ASSIGNED',
            'type' => 'food',
            'description' => 'Food parcels',
            'target_region' => 'Gaza',
            'distribution_quantity' => 2,
            'representative_id' => $representative->id,
            'beneficiary_ids' => [$beneficiary->id],
        ])->assertCreated();

        Sanctum::actingAs($beneficiaryUser);

        $this->getJson('/api/dashboard/beneficiary')
            ->assertOk()
            ->assertJsonPath('latest_request.type', 'غذاء')
            ->assertJsonPath('aid_history.0.type', 'غذاء')
            ->assertJsonPath('aid_history.0.status', 'جاري');

        $this->getJson('/api/aid-history')
            ->assertOk()
            ->assertJsonPath('stats.total_aids', 1)
            ->assertJsonPath('campaigns.0.title', 'Pending Food Project')
            ->assertJsonPath('campaigns.0.is_verified', false);
    }

    public function test_aid_management_returns_received_and_not_received_status_per_beneficiary(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-101-MGMT',
            'email' => 'association-aid-management@example.test',
            'phone' => '0591000005',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $admin = User::create([
            'name' => 'Association Admin',
            'email' => 'admin-aid-management@association.test',
            'role' => User::ROLE_INSTITUTION_ADMIN,
            'status' => 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        $representativeUser = User::create([
            'name' => 'Representative',
            'email' => 'representative-aid-management@example.test',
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
            'full_name' => 'Received Beneficiary',
            'national_id' => '623456789',
            'phone' => '0591234599',
            'date_of_birth' => '1990-01-01',
            'gender' => 'male',
            'family_size' => 4,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'platform_verified',
        ]);

        $secondBeneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'full_name' => 'Pending Beneficiary',
            'national_id' => '723456789',
            'phone' => '0591234600',
            'date_of_birth' => '1991-01-01',
            'gender' => 'female',
            'family_size' => 5,
            'address' => 'North Gaza',
            'geographic_location' => 'North Gaza',
            'humanitarian_condition' => 'large_family',
            'status' => 'platform_verified',
        ]);

        $project = AidProject::create([
            'institution_id' => $institution->id,
            'representative_id' => $representative->id,
            'name' => 'Aid Management Project',
            'code' => 'MGMT-2026-001',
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

        AidDistribution::create([
            'aid_project_id' => $project->id,
            'beneficiary_id' => $firstBeneficiary->id,
            'representative_id' => $representative->id,
            'status' => 'confirmed',
            'delivered_at' => now(),
        ]);

        Sanctum::actingAs($admin);

        $this->getJson("/api/aid-management/{$project->id}")
            ->assertOk()
            ->assertJsonPath('project.stats.total_beneficiaries', 2)
            ->assertJsonPath('project.stats.delivered_beneficiaries', 1)
            ->assertJsonPath('project.stats.pending_beneficiaries', 1)
            ->assertJsonPath('beneficiaries.0.delivery_status', 'received')
            ->assertJsonPath('beneficiaries.0.received', true)
            ->assertJsonPath('beneficiaries.1.delivery_status', 'not_received')
            ->assertJsonPath('beneficiaries.1.received', false);
    }

    public function test_representative_dashboard_returns_received_status_per_beneficiary(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-REP-DASH-001',
            'email' => 'association-rep-dashboard@example.test',
            'phone' => '0591000006',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $representativeUser = User::create([
            'name' => 'Representative',
            'email' => 'representative-dashboard@example.test',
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

        $receivedBeneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'full_name' => 'Received Dashboard Beneficiary',
            'national_id' => '823456789',
            'phone' => '0591234601',
            'date_of_birth' => '1990-01-01',
            'gender' => 'male',
            'family_size' => 4,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'platform_verified',
        ]);

        $pendingBeneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'full_name' => 'Pending Dashboard Beneficiary',
            'national_id' => '923456789',
            'phone' => '0591234602',
            'date_of_birth' => '1992-01-01',
            'gender' => 'female',
            'family_size' => 5,
            'address' => 'North Gaza',
            'geographic_location' => 'North Gaza',
            'humanitarian_condition' => 'large_family',
            'status' => 'platform_verified',
        ]);

        $project = AidProject::create([
            'institution_id' => $institution->id,
            'representative_id' => $representative->id,
            'name' => 'Representative Dashboard Project',
            'code' => 'REP-DASH-2026-001',
            'type' => 'food',
            'target_region' => 'Gaza',
            'distribution_quantity' => 1,
            'status' => 'active',
        ]);

        $project->assignments()->create([
            'beneficiary_id' => $receivedBeneficiary->id,
            'status' => 'eligible',
        ]);

        $project->assignments()->create([
            'beneficiary_id' => $pendingBeneficiary->id,
            'status' => 'eligible',
        ]);

        AidDistribution::create([
            'aid_project_id' => $project->id,
            'beneficiary_id' => $receivedBeneficiary->id,
            'representative_id' => $representative->id,
            'status' => 'confirmed',
            'delivered_at' => now(),
        ]);

        Sanctum::actingAs($representativeUser);

        $response = $this->getJson('/api/dashboard/representative')
            ->assertOk();

        $beneficiaries = collect($response->json('beneficiaries'))->keyBy('name');

        $this->assertTrue($beneficiaries['Received Dashboard Beneficiary']['received']);
        $this->assertSame('received', $beneficiaries['Received Dashboard Beneficiary']['delivery_status']);
        $this->assertNotNull($beneficiaries['Received Dashboard Beneficiary']['deliveredAt']);

        $this->assertFalse($beneficiaries['Pending Dashboard Beneficiary']['received']);
        $this->assertSame('not_received', $beneficiaries['Pending Dashboard Beneficiary']['delivery_status']);
        $this->assertNull($beneficiaries['Pending Dashboard Beneficiary']['deliveredAt']);
    }

    public function test_beneficiary_dashboard_returns_delegate_photo_upcoming_appointment_and_delivery_summary(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-BEN-DASH-001',
            'email' => 'association-beneficiary-dashboard@example.test',
            'phone' => '0591000007',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $representativeUser = User::create([
            'name' => 'Assigned Representative',
            'email' => 'assigned-representative@example.test',
            'role' => User::ROLE_REPRESENTATIVE,
            'status' => 'active',
            'institution_id' => $institution->id,
            'avatar_url' => 'https://example.test/representative-avatar.png',
            'password' => 'password',
        ]);

        $representative = Representative::create([
            'user_id' => $representativeUser->id,
            'institution_id' => $institution->id,
            'region' => 'Gaza',
            'status' => 'available',
        ]);

        $beneficiaryUser = User::create([
            'name' => 'Beneficiary User',
            'email' => 'beneficiary-dashboard@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $beneficiaryUser->id,
            'full_name' => 'Beneficiary Dashboard User',
            'national_id' => '133456789',
            'phone' => '0591234603',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 3,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'large_family',
            'status' => 'platform_verified',
        ]);

        $receivedProject = AidProject::create([
            'institution_id' => $institution->id,
            'representative_id' => $representative->id,
            'name' => 'Delivered Aid Project',
            'code' => 'BEN-DASH-2026-001',
            'type' => 'food',
            'target_region' => 'Gaza',
            'distribution_quantity' => 1,
            'status' => 'active',
        ]);

        $pendingProject = AidProject::create([
            'institution_id' => $institution->id,
            'representative_id' => $representative->id,
            'name' => 'Upcoming Appointment Project',
            'code' => 'BEN-DASH-2026-002',
            'type' => 'medical',
            'target_region' => 'Gaza',
            'distribution_quantity' => 1,
            'status' => 'active',
        ]);

        $receivedProject->assignments()->create([
            'beneficiary_id' => $beneficiary->id,
            'status' => 'eligible',
        ]);

        $pendingProject->assignments()->create([
            'beneficiary_id' => $beneficiary->id,
            'status' => 'eligible',
        ]);

        AidDistribution::create([
            'aid_project_id' => $receivedProject->id,
            'beneficiary_id' => $beneficiary->id,
            'representative_id' => $representative->id,
            'status' => 'confirmed',
            'delivered_at' => now(),
        ]);

        Appointment::create([
            'beneficiary_id' => $beneficiary->id,
            'aid_project_id' => $pendingProject->id,
            'scheduled_at' => now()->addDays(2)->setTime(10, 0),
            'location' => 'Gaza Main Center',
            'status' => 'scheduled',
        ]);

        Sanctum::actingAs($beneficiaryUser);

        $response = $this->getJson('/api/dashboard/beneficiary')
            ->assertOk()
            ->assertJsonPath('delegate.name', 'Assigned Representative')
            ->assertJsonPath('delegate.avatar_url', 'https://example.test/representative-avatar.png')
            ->assertJsonPath('delegate.institution_name', 'Support Association')
            ->assertJsonPath('delivery_summary.received_count', 1)
            ->assertJsonPath('delivery_summary.pending_count', 1)
            ->assertJsonPath('upcoming_appointment.in_next_list', true)
            ->assertJsonPath('upcoming_appointment.project_name', 'Upcoming Appointment Project')
            ->assertJsonPath('upcoming_appointment.delegate_name', 'Assigned Representative')
            ->assertJsonPath('upcoming_appointment.institution_name', 'Support Association');

        $aidHistory = collect($response->json('aid_history'))->keyBy('project_name');

        $this->assertSame('received', $aidHistory['Delivered Aid Project']['delivery_status']);
        $this->assertSame('not_received', $aidHistory['Upcoming Appointment Project']['delivery_status']);
    }

    public function test_beneficiary_dashboard_returns_project_and_location_fallback_when_no_appointment_exists(): void
    {
        $institution = Institution::create([
            'name' => 'Fallback Support Association',
            'license_number' => 'LIC-BEN-DASH-002',
            'email' => 'association-beneficiary-fallback@example.test',
            'phone' => '0591000011',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $representativeUser = User::create([
            'name' => 'Fallback Representative',
            'email' => 'fallback-representative@example.test',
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
            'name' => 'Fallback Beneficiary User',
            'email' => 'beneficiary-fallback@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $beneficiaryUser->id,
            'full_name' => 'Fallback Beneficiary Dashboard User',
            'national_id' => '133456799',
            'phone' => '0591234699',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 3,
            'address' => 'Gaza City',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'large_family',
            'status' => 'platform_verified',
        ]);

        $pendingProject = AidProject::create([
            'institution_id' => $institution->id,
            'representative_id' => $representative->id,
            'name' => 'Assigned Without Appointment Project',
            'code' => 'BEN-DASH-2026-003',
            'type' => 'medical',
            'target_region' => 'Central Gaza',
            'distribution_quantity' => 1,
            'status' => 'active',
        ]);

        $pendingProject->assignments()->create([
            'beneficiary_id' => $beneficiary->id,
            'status' => 'eligible',
        ]);

        Sanctum::actingAs($beneficiaryUser);

        $this->getJson('/api/dashboard/beneficiary')
            ->assertOk()
            ->assertJsonPath('upcoming_appointment.in_next_list', false)
            ->assertJsonPath('upcoming_appointment.project_name', 'Assigned Without Appointment Project')
            ->assertJsonPath('upcoming_appointment.location', 'Central Gaza')
            ->assertJsonPath('upcoming_appointment.delegate_name', 'Fallback Representative')
            ->assertJsonPath('upcoming_appointment.institution_name', 'Fallback Support Association');
    }

    public function test_beneficiary_can_view_aid_details_submit_feedback_and_institution_can_see_it(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-FEEDBACK-001',
            'email' => 'association-feedback@example.test',
            'phone' => '0591000008',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $admin = User::create([
            'name' => 'Association Admin',
            'email' => 'admin-feedback@association.test',
            'role' => User::ROLE_INSTITUTION_ADMIN,
            'status' => 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        $representativeUser = User::create([
            'name' => 'Feedback Representative',
            'email' => 'representative-feedback@example.test',
            'role' => User::ROLE_REPRESENTATIVE,
            'status' => 'active',
            'institution_id' => $institution->id,
            'avatar_url' => 'https://example.test/feedback-representative.png',
            'password' => 'password',
        ]);

        $representative = Representative::create([
            'user_id' => $representativeUser->id,
            'institution_id' => $institution->id,
            'region' => 'Gaza',
            'status' => 'available',
        ]);

        $beneficiaryUser = User::create([
            'name' => 'Feedback Beneficiary User',
            'email' => 'beneficiary-feedback@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $beneficiaryUser->id,
            'full_name' => 'Feedback Beneficiary',
            'national_id' => '533456789',
            'phone' => '0591234604',
            'date_of_birth' => '1991-01-01',
            'gender' => 'female',
            'family_size' => 6,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'large_family',
            'status' => 'platform_verified',
        ]);

        $project = AidProject::create([
            'institution_id' => $institution->id,
            'representative_id' => $representative->id,
            'name' => 'Feedback Aid Project',
            'code' => 'FDBK-2026-001',
            'type' => 'food',
            'description' => 'Food parcels with delegate details',
            'target_region' => 'Gaza',
            'distribution_quantity' => 2,
            'status' => 'active',
        ]);

        $project->assignments()->create([
            'beneficiary_id' => $beneficiary->id,
            'status' => 'eligible',
        ]);

        AidDistribution::create([
            'aid_project_id' => $project->id,
            'beneficiary_id' => $beneficiary->id,
            'representative_id' => $representative->id,
            'status' => 'confirmed',
            'delivered_at' => now(),
        ]);

        Sanctum::actingAs($beneficiaryUser);

        $historyResponse = $this->getJson('/api/aid-history')
            ->assertOk()
            ->assertJsonPath('campaigns.0.type', 'غذاء')
            ->assertJsonPath('campaigns.0.delivery_label', 'مستلم');

        $itemId = collect($historyResponse->json('campaigns'))
            ->firstWhere('project_code', 'FDBK-2026-001')['id'];

        $this->getJson("/api/aid-history/{$itemId}")
            ->assertOk()
            ->assertJsonPath('title', 'Feedback Aid Project')
            ->assertJsonPath('delegate.name', 'Feedback Representative')
            ->assertJsonPath('delegate.avatar_url', 'https://example.test/feedback-representative.png')
            ->assertJsonPath('delivery_label', 'مستلم')
            ->assertJsonPath('feedback_allowed', true);

        $this->postJson("/api/aid-history/{$itemId}/feedback", [
            'rating' => 4,
            'features' => ['time', 'communication'],
            'comment' => 'وصلت المساعدة بوقت ممتاز',
        ])
            ->assertOk()
            ->assertJsonPath('feedback.rating', 4)
            ->assertJsonPath('feedback.comment', 'وصلت المساعدة بوقت ممتاز');

        $this->assertDatabaseHas('aid_feedback', [
            'aid_project_id' => $project->id,
            'beneficiary_id' => $beneficiary->id,
            'representative_id' => $representative->id,
            'institution_id' => $institution->id,
            'rating' => 4,
            'comment' => 'وصلت المساعدة بوقت ممتاز',
        ]);

        Sanctum::actingAs($admin);

        $managementResponse = $this->getJson("/api/aid-management/{$project->id}")
            ->assertOk()
            ->assertJsonPath('project.stats.feedback_count', 1)
            ->assertJsonPath('project.stats.average_rating', 4)
            ->assertJsonPath('beneficiaries.0.feedback_submitted', true)
            ->assertJsonPath('beneficiaries.0.feedback.rating', 4)
            ->assertJsonPath('beneficiaries.0.feedback.comment', 'وصلت المساعدة بوقت ممتاز');

        $this->assertSame(
            ['time', 'communication'],
            $managementResponse->json('beneficiaries.0.feedback.features')
        );

        $this->getJson("/api/aid-projects/{$project->id}")
            ->assertOk()
            ->assertJsonPath('feedback.0.rating', 4);
    }

    public function test_institution_admin_can_update_and_delete_own_project(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-102',
            'email' => 'association-crud@example.test',
            'phone' => '0591000002',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $admin = User::create([
            'name' => 'Association Admin',
            'email' => 'admin-crud@association.test',
            'role' => User::ROLE_INSTITUTION_ADMIN,
            'status' => 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        $representativeUser = User::create([
            'name' => 'Representative',
            'email' => 'representative-crud@example.test',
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
            'national_id' => '323456789',
            'phone' => '0591234569',
            'date_of_birth' => '1990-01-01',
            'gender' => 'male',
            'family_size' => 4,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'platform_verified',
        ]);

        $secondBeneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'full_name' => 'Second Beneficiary',
            'national_id' => '423456789',
            'phone' => '0591234570',
            'date_of_birth' => '1990-01-01',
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
            'name' => 'Original Project',
            'code' => 'CRUD-2026-001',
            'type' => 'food',
            'target_region' => 'Gaza',
            'distribution_quantity' => 1,
            'status' => 'active',
        ]);

        $project->assignments()->create([
            'beneficiary_id' => $firstBeneficiary->id,
            'status' => 'eligible',
        ]);

        Sanctum::actingAs($admin);

        $this->putJson("/api/aid-projects/{$project->id}", [
            'name' => 'Updated Project',
            'code' => 'CRUD-2026-UPDATED',
            'type' => 'medical',
            'description' => 'Updated description',
            'target_region' => 'North Gaza',
            'distribution_quantity' => 3,
            'representative_id' => $representative->id,
            'beneficiary_ids' => [$secondBeneficiary->id],
        ])
            ->assertOk()
            ->assertJsonPath('name', 'Updated Project')
            ->assertJsonCount(1, 'assignments');

        $this->assertDatabaseHas('aid_projects', [
            'id' => $project->id,
            'code' => 'CRUD-2026-UPDATED',
            'type' => 'medical',
            'distribution_quantity' => 3,
        ]);

        $this->assertDatabaseMissing('aid_assignments', [
            'aid_project_id' => $project->id,
            'beneficiary_id' => $firstBeneficiary->id,
        ]);

        $this->assertDatabaseHas('aid_assignments', [
            'aid_project_id' => $project->id,
            'beneficiary_id' => $secondBeneficiary->id,
        ]);

        $this->deleteJson("/api/aid-projects/{$project->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('aid_projects', [
            'id' => $project->id,
        ]);
    }
}
