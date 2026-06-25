<?php

namespace Tests\Feature;

use App\Models\Beneficiary;
use App\Models\FamilyMember;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BeneficiaryDocumentUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_beneficiary_can_upload_document_image(): void
    {
        Storage::fake('public');

        $user = User::create([
            'name' => 'Beneficiary',
            'email' => 'beneficiary@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $user->id,
            'full_name' => 'Beneficiary User',
            'national_id' => '123456789',
            'phone' => '0591234567',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 3,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'submitted',
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/beneficiary/documents', [
            'file' => UploadedFile::fake()->image('question 1.png', 640, 480),
            'type' => 'beneficiary_document',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('type', 'beneficiary_document')
            ->assertJsonPath('status', 'pending');

        $documentPath = str_replace('/storage/', '', $response->json('path'));

        Storage::disk('public')->assertExists($documentPath);

        $this->assertDatabaseHas('documents', [
            'type' => 'beneficiary_document',
            'status' => 'pending',
        ]);
    }

    public function test_beneficiary_can_upload_larger_jpg_document(): void
    {
        Storage::fake('public');

        $user = User::create([
            'name' => 'Beneficiary',
            'email' => 'large-beneficiary@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $user->id,
            'full_name' => 'Large Beneficiary User',
            'national_id' => '223456789',
            'phone' => '0592234567',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 3,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'submitted',
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/beneficiary/documents', [
            'file' => UploadedFile::fake()->image('photo_2026-05-31_13-59-33.jpg', 2400, 1800)->size(12 * 1024),
            'type' => 'beneficiary_document',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('type', 'beneficiary_document');
    }

    public function test_beneficiary_can_upload_document_image_as_data_url(): void
    {
        Storage::fake('public');

        $user = User::create([
            'name' => 'Beneficiary',
            'email' => 'data-url-beneficiary@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $user->id,
            'full_name' => 'Data Url Beneficiary User',
            'national_id' => '323456789',
            'phone' => '0593234567',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 3,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'submitted',
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/beneficiary/documents', [
            'file_data' => 'data:image/jpeg;base64,'.base64_encode('fake-image-content'),
            'file_name' => 'photo_2026-05-31_13-59-33.jpg',
            'type' => 'beneficiary_document',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('type', 'beneficiary_document')
            ->assertJsonPath('status', 'pending');

        $documentPath = str_replace('/storage/', '', $response->json('path'));

        Storage::disk('public')->assertExists($documentPath);
    }

    public function test_admin_details_include_pending_documents_and_institution_details_also_show_them(): void
    {
        $beneficiaryUser = User::create([
            'name' => 'Document Owner',
            'email' => 'document-owner@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $beneficiaryUser->id,
            'full_name' => 'Document Owner',
            'national_id' => '423456789',
            'phone' => '0594234567',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 3,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'submitted',
        ]);

        $beneficiary->documents()->create([
            'type' => 'beneficiary_document',
            'path' => '/storage/beneficiary-documents/'.$beneficiary->id.'/identity.jpg',
            'status' => 'pending',
        ]);

        $admin = User::create([
            'name' => 'Platform Admin',
            'email' => 'platform-admin@example.test',
            'role' => User::ROLE_PLATFORM_ADMIN,
            'status' => 'active',
            'password' => 'password',
        ]);

        Sanctum::actingAs($admin);

        $this->getJson("/api/admin/beneficiaries/{$beneficiary->id}")
            ->assertOk()
            ->assertJsonPath('documents.0.type', 'beneficiary_document')
            ->assertJsonPath('documents.0.is_image', true)
            ->assertJsonPath('documents.0.file_url', url('/storage/beneficiary-documents/'.$beneficiary->id.'/identity.jpg'));

        $institutionAdmin = User::create([
            'name' => 'Institution Admin',
            'email' => 'institution-admin@example.test',
            'role' => User::ROLE_INSTITUTION_ADMIN,
            'status' => 'active',
            'password' => 'password',
        ]);

        Sanctum::actingAs($institutionAdmin);

        $this->getJson("/api/beneficiaries/{$beneficiary->id}")
            ->assertOk()
            ->assertJsonCount(1, 'documents');
    }

    public function test_family_member_documents_are_visible_to_institution_before_admin_approval(): void
    {
        Storage::fake('public');

        $beneficiaryUser = User::create([
            'name' => 'Family Document Owner',
            'email' => 'family-document-owner@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $beneficiaryUser->id,
            'full_name' => 'Family Document Owner',
            'national_id' => '523456789',
            'phone' => '0595234567',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 2,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'submitted',
        ]);

        $member = FamilyMember::create([
            'beneficiary_id' => $beneficiary->id,
            'full_name' => 'Family Child',
            'national_id' => '777888999',
            'gender' => 'female',
            'date_of_birth' => '2014-01-01',
            'relation' => 'إبنة',
            'has_chronic_disease' => false,
            'has_disability' => false,
            'status' => 'complete',
        ]);

        Sanctum::actingAs($beneficiaryUser);

        $upload = $this->postJson('/api/beneficiary/documents', [
            'file_data' => 'data:image/png;base64,'.base64_encode('family-member-image'),
            'file_name' => 'member-id.png',
            'type' => 'family_member_identity_document',
            'family_member_id' => $member->id,
        ])
            ->assertCreated()
            ->assertJsonPath('owner_type', 'family_member')
            ->assertJsonPath('family_member_id', $member->id)
            ->assertJsonPath('status', 'pending');

        $institutionAdmin = User::create([
            'name' => 'Institution Reader',
            'email' => 'institution-reader@example.test',
            'role' => User::ROLE_INSTITUTION_ADMIN,
            'status' => 'active',
            'password' => 'password',
        ]);

        Sanctum::actingAs($institutionAdmin);

        $this->getJson("/api/beneficiaries/{$beneficiary->id}")
            ->assertOk()
            ->assertJsonCount(1, 'documents');

        $admin = User::create([
            'name' => 'Platform Reviewer',
            'email' => 'platform-reviewer@example.test',
            'role' => User::ROLE_PLATFORM_ADMIN,
            'status' => 'active',
            'password' => 'password',
        ]);

        Sanctum::actingAs($admin);

        $this->patchJson("/api/admin/documents/{$upload->json('id')}/status", [
            'status' => 'approved',
        ])
            ->assertOk()
            ->assertJsonPath('status', 'approved')
            ->assertJsonPath('family_member_id', $member->id);

        Sanctum::actingAs($institutionAdmin);

        $this->getJson("/api/beneficiaries/{$beneficiary->id}")
            ->assertOk()
            ->assertJsonPath('documents.0.type', 'family_member_identity_document')
            ->assertJsonPath('documents.0.owner_type', 'family_member')
            ->assertJsonPath('documents.0.family_member_id', $member->id)
            ->assertJsonPath('documents.0.is_image', true);
    }

    public function test_beneficiary_can_delete_own_family_member_document(): void
    {
        Storage::fake('public');

        $beneficiaryUser = User::create([
            'name' => 'Delete Document Owner',
            'email' => 'delete-document-owner@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $beneficiaryUser->id,
            'full_name' => 'Delete Document Owner',
            'national_id' => '623456789',
            'phone' => '0596234567',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 2,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'submitted',
        ]);

        $member = FamilyMember::create([
            'beneficiary_id' => $beneficiary->id,
            'full_name' => 'Delete Document Child',
            'national_id' => '888999777',
            'gender' => 'female',
            'date_of_birth' => '2014-01-01',
            'relation' => 'إبنة',
            'has_chronic_disease' => false,
            'has_disability' => false,
            'status' => 'complete',
        ]);

        Storage::disk('public')->put("beneficiary-documents/{$beneficiary->id}/family-members/{$member->id}/id.png", 'image');

        $document = $beneficiary->documents()->create([
            'family_member_id' => $member->id,
            'type' => 'family_member_identity_document',
            'path' => "/storage/beneficiary-documents/{$beneficiary->id}/family-members/{$member->id}/id.png",
            'status' => 'pending',
        ]);

        Sanctum::actingAs($beneficiaryUser);

        $this->deleteJson("/api/beneficiary/documents/{$document->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('documents', [
            'id' => $document->id,
        ]);

        Storage::disk('public')->assertMissing("beneficiary-documents/{$beneficiary->id}/family-members/{$member->id}/id.png");
    }

    public function test_beneficiary_can_attach_existing_document_to_family_member(): void
    {
        $beneficiaryUser = User::create([
            'name' => 'Attach Document Owner',
            'email' => 'attach-document-owner@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $beneficiaryUser->id,
            'full_name' => 'Attach Document Owner',
            'national_id' => '723456789',
            'phone' => '0597234567',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 2,
            'address' => 'Gaza',
            'geographic_location' => 'Gaza',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'submitted',
        ]);

        $member = FamilyMember::create([
            'beneficiary_id' => $beneficiary->id,
            'full_name' => 'Attach Document Child',
            'national_id' => '111999777',
            'gender' => 'female',
            'date_of_birth' => '2014-01-01',
            'relation' => 'إبنة',
            'has_chronic_disease' => false,
            'has_disability' => false,
            'status' => 'complete',
        ]);

        $document = $beneficiary->documents()->create([
            'type' => 'supporting_document',
            'path' => "/storage/beneficiary-documents/{$beneficiary->id}/id.png",
            'status' => 'approved',
            'verified_by' => $beneficiaryUser->id,
            'verified_at' => now(),
        ]);

        Sanctum::actingAs($beneficiaryUser);

        $this->patchJson("/api/beneficiary/documents/{$document->id}", [
            'family_member_id' => $member->id,
            'type' => 'family_member_identity_document',
        ])
            ->assertOk()
            ->assertJsonPath('family_member_id', $member->id)
            ->assertJsonPath('owner_type', 'family_member')
            ->assertJsonPath('status', 'pending');

        $this->assertDatabaseHas('documents', [
            'id' => $document->id,
            'family_member_id' => $member->id,
            'type' => 'family_member_identity_document',
            'status' => 'pending',
            'verified_by' => null,
        ]);
    }
}
