<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileImageUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_upload_profile_image(): void
    {
        Storage::fake('public');

        $user = User::create([
            'name' => 'Beneficiary',
            'email' => 'beneficiary@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/upload/profile-image', [
            'image' => UploadedFile::fake()->image('avatar.jpg', 256, 256),
        ]);

        $response
            ->assertOk()
            ->assertJsonStructure(['image', 'avatar_url', 'user']);

        $user->refresh();

        $this->assertNotNull($user->avatar_url);
        $this->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.avatar_url', $user->avatar_url);
        Storage::disk('public')->assertExists(
            str_replace('/storage/', '', parse_url($user->avatar_url, PHP_URL_PATH))
        );
    }

    public function test_profile_image_upload_rejects_unsupported_files(): void
    {
        Storage::fake('public');

        Sanctum::actingAs(User::create([
            'name' => 'Beneficiary',
            'email' => 'beneficiary@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]));

        $this->postJson('/api/upload/profile-image', [
            'image' => UploadedFile::fake()->create('avatar.txt', 2, 'text/plain'),
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['image']);
    }
}
