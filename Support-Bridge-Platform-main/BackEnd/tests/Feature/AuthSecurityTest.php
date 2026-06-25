<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_failed_login_is_audited(): void
    {
        $user = User::create([
            'name' => 'User',
            'email' => 'user@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $this->withServerVariables(['REMOTE_ADDR' => '192.0.2.10'])->postJson('/api/auth/login', [
            'email' => 'user@example.test',
            'password' => 'wrong-password',
        ])->assertUnprocessable();

        $this->assertDatabaseHas('audit_logs', [
            'actor_user_id' => null,
            'action' => 'auth.login_failed',
            'auditable_type' => User::class,
            'auditable_id' => $user->id,
        ]);
    }

    public function test_repeated_login_attempts_are_rate_limited(): void
    {
        User::create([
            'name' => 'User',
            'email' => 'limited@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->withServerVariables(['REMOTE_ADDR' => '192.0.2.20'])->postJson('/api/auth/login', [
                'email' => 'limited@example.test',
                'password' => 'wrong-password',
            ])->assertUnprocessable();
        }

        $this->withServerVariables(['REMOTE_ADDR' => '192.0.2.20'])->postJson('/api/auth/login', [
            'email' => 'limited@example.test',
            'password' => 'wrong-password',
        ])->assertTooManyRequests();
    }
}
