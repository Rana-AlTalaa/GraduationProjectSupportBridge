<?php

namespace Tests\Feature;

use App\Mail\OtpCodeMail;
use App\Models\Institution;
use App\Models\Representative;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class AuthOtpTest extends TestCase
{
    use RefreshDatabase;

    public function test_otp_is_emailed_and_can_only_be_used_once(): void
    {
        Mail::fake();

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

        $this->postJson('/api/auth/resend-otp', [
            'email' => 'representative@example.test',
        ])->assertOk()->assertJsonMissingPath('demo_otp');

        $code = null;
        Mail::assertSent(OtpCodeMail::class, function (OtpCodeMail $mail) use (&$code): bool {
            $code = $mail->code;

            return $mail->hasTo('representative@example.test');
        });

        $this->postJson('/api/auth/verify-otp', [
            'email' => 'representative@example.test',
            'otp' => $code,
            'purpose' => 'login',
        ])
            ->assertOk()
            ->assertJsonPath('user.role', User::ROLE_REPRESENTATIVE)
            ->assertJsonStructure(['token']);

        $this->postJson('/api/auth/verify-otp', [
            'email' => 'representative@example.test',
            'otp' => $code,
            'purpose' => 'login',
        ])->assertStatus(410);
    }

    public function test_resend_does_not_expose_the_otp_in_the_response(): void
    {
        Mail::fake();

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
        ])->assertStatus(410);

        $this->postJson('/api/auth/resend-otp', [
            'email' => 'yousefelhabil@gmail.com',
        ])
            ->assertOk()
            ->assertJsonMissingPath('demo_otp');

        Mail::assertSent(OtpCodeMail::class, fn (OtpCodeMail $mail): bool => $mail->hasTo('yousefelhabil@gmail.com') && preg_match('/^\d{5}$/', $mail->code) === 1
        );
    }
}
