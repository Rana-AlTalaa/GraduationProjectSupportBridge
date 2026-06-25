<?php

namespace Tests\Feature;

use App\Models\Institution;
use App\Models\Representative;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthOtpTest extends TestCase
{
    use RefreshDatabase;

    public function test_representative_demo_otp_login_returns_session(): void
    {
        $institution = Institution::create([
            'name' => 'Support Association',
            'license_number' => 'LIC-OTP',
            'email' => 'association@example.test',
            'phone' => '0591000000',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $user = User::create([
            'name' => 'Representative',
            'email' => 'representative@example.test',
            'role' => User::ROLE_REPRESENTATIVE,
            'status' => 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        Representative::create([
            'user_id' => $user->id,
            'institution_id' => $institution->id,
            'region' => 'Gaza',
            'status' => 'available',
        ]);

        $response = $this->postJson('/api/auth/verify-otp', [
            'email' => 'representative@example.test',
            'otp' => '12345',
            'purpose' => 'login',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('user.role', User::ROLE_REPRESENTATIVE)
            ->assertJsonStructure(['token']);
    }

    public function test_yousef_has_custom_demo_otp_code(): void
    {
        $institution = Institution::create([
            'name' => 'Alliance Association',
            'license_number' => 'LIC-OTP-YOUSEF',
            'email' => 'alliance@example.test',
            'phone' => '0591000009',
            'city' => 'Gaza',
            'address' => 'Gaza',
            'status' => 'active',
        ]);

        $user = User::create([
            'name' => 'يوسف',
            'email' => 'yousefelhabil@gmail.com',
            'role' => User::ROLE_REPRESENTATIVE,
            'status' => 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        Representative::create([
            'user_id' => $user->id,
            'institution_id' => $institution->id,
            'region' => 'Gaza',
            'status' => 'available',
        ]);

        $this->postJson('/api/auth/verify-otp', [
            'email' => 'yousefelhabil@gmail.com',
            'otp' => '12345',
            'purpose' => 'login',
        ])->assertUnauthorized();

        $this->postJson('/api/auth/verify-otp', [
            'email' => 'yousefelhabil@gmail.com',
            'otp' => '11111',
            'purpose' => 'login',
        ])
            ->assertOk()
            ->assertJsonPath('user.email', 'yousefelhabil@gmail.com')
            ->assertJsonStructure(['token']);

        $this->postJson('/api/auth/resend-otp', [
            'email' => 'yousefelhabil@gmail.com',
        ])
            ->assertOk()
            ->assertJsonPath('demo_otp', '11111');
    }
}
