<?php

namespace Tests\Feature;

use App\Models\Institution;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class InstitutionRegistrationImageTest extends TestCase
{
    use RefreshDatabase;

    public function test_institution_registration_requires_images(): void
    {
        $response = $this->postJson('/api/auth/register/institution', [
            'name' => 'Support Association',
            'license_number' => 'LIC-REQ-IMG',
            'email' => 'association-required@example.test',
            'password' => 'password123',
            'phone' => '0591000000',
            'city' => 'Gaza',
        ]);

        $response
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'commercial_register_image',
                'logo_image',
                'work_license_image',
            ]);
    }

    public function test_institution_registration_stores_images_and_returns_urls(): void
    {
        Storage::fake('public');

        $response = $this->post('/api/auth/register/institution', [
            'name' => 'Support Association',
            'license_number' => 'LIC-HAS-IMG',
            'email' => 'association-images@example.test',
            'password' => 'password123',
            'phone' => '0591000001',
            'city' => 'Gaza',
            'commercial_register_image' => UploadedFile::fake()->create('register.jpg', 100, 'image/jpeg'),
            'logo_image' => UploadedFile::fake()->create('logo.png', 100, 'image/png'),
            'work_license_image' => UploadedFile::fake()->create('license.webp', 100, 'image/webp'),
        ], [
            'Accept' => 'application/json',
        ]);

        $response
            ->assertCreated()
            ->assertJsonStructure([
                'institution' => [
                    'commercial_register_image_url',
                    'logo_image_url',
                    'work_license_image_url',
                ],
                'user' => [
                    'institution' => [
                        'commercial_register_image_url',
                        'logo_image_url',
                        'work_license_image_url',
                    ],
                ],
            ]);

        $institution = Institution::where('license_number', 'LIC-HAS-IMG')->firstOrFail();

        Storage::disk('public')->assertExists(str_replace('/storage/', '', $institution->commercial_register_image_path));
        Storage::disk('public')->assertExists(str_replace('/storage/', '', $institution->logo_image_path));
        Storage::disk('public')->assertExists(str_replace('/storage/', '', $institution->work_license_image_path));
    }
}
