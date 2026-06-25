<?php

namespace Tests\Feature;

use App\Models\Document;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class InstitutionDocumentRegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_institution_registration_stores_logo_and_documents_and_admin_can_view_them(): void
    {
        Storage::fake('public');

        $response = $this
            ->withHeader('Accept', 'application/json')
            ->post('/api/auth/register/institution', [
                'name' => 'Yusuf Alliance',
                'license_number' => 'LIC-2026-200',
                'email' => 'institution@example.test',
                'password' => 'password123',
                'phone' => '0599990001',
                'city' => 'Gaza',
                'address' => 'Main Street',
                'logo_image' => UploadedFile::fake()->create('logo.png', 120, 'image/png'),
                'work_license_image' => UploadedFile::fake()->create('work-license.webp', 120, 'image/webp'),
                'commercial_register_image' => UploadedFile::fake()->create('register.jpg', 120, 'image/jpeg'),
            ]);

        $response
            ->assertCreated()
            ->assertJsonCount(3, 'institution.documents');

        $institutionId = $response->json('institution.id');
        $ownerId = $response->json('user.id');

        $logoDocument = Document::query()
            ->where('institution_id', $institutionId)
            ->where('type', 'institution_logo')
            ->firstOrFail();

        $this->assertDatabaseHas('documents', [
            'institution_id' => $institutionId,
            'type' => 'work_license',
            'status' => 'pending',
        ]);

        $this->assertDatabaseHas('documents', [
            'institution_id' => $institutionId,
            'type' => 'commercial_register',
            'status' => 'pending',
        ]);

        Storage::disk('public')->assertExists(
            str_replace('/storage/', '', $logoDocument->path)
        );

        $owner = User::findOrFail($ownerId);
        $owner->update(['status' => 'active']);

        Sanctum::actingAs($owner);

        $this->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.institution.logo_url', $logoDocument->path);

        $admin = User::create([
            'name' => 'Platform Admin',
            'email' => 'platform-admin@example.test',
            'role' => User::ROLE_PLATFORM_ADMIN,
            'status' => 'active',
            'password' => 'password',
        ]);

        Sanctum::actingAs($admin);

        $details = $this->getJson("/api/admin/institutions/{$institutionId}");

        $details
            ->assertOk()
            ->assertJsonPath('logo', url($logoDocument->path))
            ->assertJsonCount(3, 'documents')
            ->assertJsonFragment([
                'type' => 'institution_logo',
                'file_url' => url($logoDocument->path),
            ]);
    }

    public function test_admin_can_create_institution_with_logo_and_documents(): void
    {
        Storage::fake('public');

        $admin = User::create([
            'name' => 'Platform Admin',
            'email' => 'another-admin@example.test',
            'role' => User::ROLE_PLATFORM_ADMIN,
            'status' => 'active',
            'password' => 'password',
        ]);

        Sanctum::actingAs($admin);

        $response = $this->post('/api/institutions', [
            'name' => 'Admin Created Institution',
            'license_number' => 'ADM-2026-77',
            'owner_name' => 'Owner User',
            'owner_email' => 'owner-user@example.test',
            'password' => 'password123',
            'email' => 'admin-created@example.test',
            'phone' => '0591112223',
            'city' => 'Gaza',
            'address' => 'Administrative Address',
            'status' => 'active',
            'logo_image' => UploadedFile::fake()->create('admin-logo.png', 80, 'image/png'),
            'work_license_image' => UploadedFile::fake()->create('admin-work-license.pdf', 100, 'application/pdf'),
            'commercial_register_image' => UploadedFile::fake()->create('admin-register.pdf', 100, 'application/pdf'),
        ], ['Accept' => 'application/json']);

        $response
            ->assertCreated()
            ->assertJsonCount(3, 'documents');

        $institutionId = $response->json('id');

        $this->assertDatabaseHas('institutions', [
            'id' => $institutionId,
            'name' => 'Admin Created Institution',
        ]);

        $this->assertDatabaseHas('documents', [
            'institution_id' => $institutionId,
            'type' => 'institution_logo',
        ]);

        $details = $this->getJson("/api/admin/institutions/{$institutionId}");

        $details
            ->assertOk()
            ->assertJsonCount(3, 'documents');
    }
}
