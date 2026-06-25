<?php

namespace Tests\Feature;

use App\Models\Beneficiary;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BeneficiaryQrCodeTest extends TestCase
{
    use RefreshDatabase;

    public function test_beneficiary_dashboard_returns_qr_token_not_external_image_url(): void
    {
        $user = User::create([
            'name' => 'Beneficiary',
            'email' => 'beneficiary@example.test',
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $beneficiary = Beneficiary::create([
            'uuid' => Str::uuid(),
            'user_id' => $user->id,
            'full_name' => 'Beneficiary User',
            'national_id' => '123456789',
            'phone' => '0591234567',
            'date_of_birth' => '1990-01-01',
            'gender' => 'female',
            'family_size' => 3,
            'address' => 'Address',
            'geographic_location' => 'Region',
            'humanitarian_condition' => 'displaced_household',
            'status' => 'platform_verified',
        ]);

        $token = (string) Str::uuid();
        $beneficiary->qrCode()->create([
            'token' => $token,
            'active' => true,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/dashboard/beneficiary')
            ->assertOk()
            ->assertJsonPath('account_status.qr_token', $token)
            ->assertJsonPath('account_status.qr_active', true)
            ->assertJsonMissingPath('account_status.qr_code');

        $this->getJson('/api/beneficiary/qr-code')
            ->assertOk()
            ->assertJsonPath('token', $token)
            ->assertJsonPath('active', true);
    }
}
