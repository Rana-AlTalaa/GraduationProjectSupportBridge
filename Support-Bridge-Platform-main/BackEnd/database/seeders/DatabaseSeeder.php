<?php

namespace Database\Seeders;

use App\Models\AidDistribution;
use App\Models\AidProject;
use App\Models\Appointment;
use App\Models\AuditLog;
use App\Models\Beneficiary;
use App\Models\Document;
use App\Models\FamilyMember;
use App\Models\Household;
use App\Models\Institution;
use App\Models\Notification;
use App\Models\Representative;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    private User $platformAdmin;

    public function run(): void
    {
        DB::transaction(function (): void {
            $this->platformAdmin = $this->seedPlatformAdmin();

            [$institutions, $representatives] = $this->seedInstitutionsAndRepresentatives();
            $beneficiaries = $this->seedBeneficiaries();
            $projects = $this->seedProjects($institutions, $representatives, $beneficiaries);

            $this->seedNotifications($institutions, $representatives, $beneficiaries);
            $this->seedAuditLogs($projects, $institutions, $beneficiaries);
            $this->call(ArabicDemoDataSeeder::class);
        });
    }

    private function seedPlatformAdmin(): User
    {
        return User::updateOrCreate([
            'email' => 'admin@support-bridge.local',
        ], [
            'name' => 'Platform Admin',
            'phone' => '0599000000',
            'role' => User::ROLE_PLATFORM_ADMIN,
            'status' => 'active',
            'password' => 'password',
        ]);
    }

    /**
     * @return array{0: array<string, Institution>, 1: array<string, Representative>}
     */
    private function seedInstitutionsAndRepresentatives(): array
    {
        $institutionDefinitions = [
            'pra' => [
                'admin_email' => 'association@support-bridge.local',
                'admin_name' => 'Palestinian Relief Association',
                'admin_phone' => '0599000001',
                'license_number' => 'NGO-2026-001',
                'name' => 'Palestinian Relief Association',
                'email' => 'association@support-bridge.local',
                'phone' => '0599000001',
                'city' => 'Gaza',
                'address' => 'Tal Al-Hawa, Gaza',
                'status' => 'active',
                'approved_at' => now()->subDays(40),
            ],
            'hope' => [
                'admin_email' => 'education@support-bridge.local',
                'admin_name' => 'Hope Learning Society',
                'admin_phone' => '0599000003',
                'license_number' => 'NGO-2026-003',
                'name' => 'Hope Learning Society',
                'email' => 'education@support-bridge.local',
                'phone' => '0599000003',
                'city' => 'Khan Younis',
                'address' => 'Al-Amal district, Khan Younis',
                'status' => 'active',
                'approved_at' => now()->subDays(28),
            ],
            'pending' => [
                'admin_email' => 'pending-association@support-bridge.local',
                'admin_name' => 'Pending Medical NGO',
                'admin_phone' => '0599000002',
                'license_number' => 'NGO-2026-002',
                'name' => 'Pending Medical NGO',
                'email' => 'pending-association@support-bridge.local',
                'phone' => '0599000002',
                'city' => 'Rafah',
                'address' => 'Rafah central district',
                'status' => 'pending',
                'approved_at' => null,
            ],
            'north' => [
                'admin_email' => 'suspended-association@support-bridge.local',
                'admin_name' => 'Northern Shelter Network',
                'admin_phone' => '0599000004',
                'license_number' => 'NGO-2026-004',
                'name' => 'Northern Shelter Network',
                'email' => 'suspended-association@support-bridge.local',
                'phone' => '0599000004',
                'city' => 'North Gaza',
                'address' => 'Jabalia Camp, North Gaza',
                'status' => 'suspended',
                'approved_at' => now()->subDays(55),
            ],
        ];

        $institutions = [];

        foreach ($institutionDefinitions as $key => $definition) {
            $admin = User::updateOrCreate([
                'email' => $definition['admin_email'],
            ], [
                'name' => $definition['admin_name'],
                'phone' => $definition['admin_phone'],
                'role' => User::ROLE_INSTITUTION_ADMIN,
                'status' => $definition['status'],
                'password' => 'password',
            ]);

            $institution = Institution::updateOrCreate([
                'license_number' => $definition['license_number'],
            ], [
                'owner_user_id' => $admin->id,
                'name' => $definition['name'],
                'email' => $definition['email'],
                'phone' => $definition['phone'],
                'city' => $definition['city'],
                'address' => $definition['address'],
                'status' => $definition['status'],
                'approved_at' => $definition['approved_at'],
            ]);

            $admin->update(['institution_id' => $institution->id]);
            $institutions[$key] = $institution;
        }

        $representatives = [];

        foreach ([
            'mohammed' => [
                'institution' => 'pra',
                'email' => 'representative@support-bridge.local',
                'name' => 'Mohammed Field Rep',
                'phone' => '0599111111',
                'region' => 'Gaza',
                'status' => 'available',
            ],
            'rana' => [
                'institution' => 'pra',
                'email' => 'representative.south@support-bridge.local',
                'name' => 'Rana South Rep',
                'phone' => '0599111112',
                'region' => 'Rafah',
                'status' => 'available',
            ],
            'dana' => [
                'institution' => 'hope',
                'email' => 'representative.education@support-bridge.local',
                'name' => 'Dana Classroom Rep',
                'phone' => '0599111113',
                'region' => 'Khan Younis',
                'status' => 'available',
            ],
            'basel' => [
                'institution' => 'hope',
                'email' => 'representative.mobile@support-bridge.local',
                'name' => 'Basel Mobile Clinic',
                'phone' => '0599111114',
                'region' => 'Deir al-Balah',
                'status' => 'available',
            ],
        ] as $key => $definition) {
            $representatives[$key] = $this->representative($institutions[$definition['institution']], $definition);
        }

        return [$institutions, $representatives];
    }

    /**
     * @return array<string, Beneficiary>
     */
    private function seedBeneficiaries(): array
    {
        $beneficiaries = [];

        foreach ([
            [
                'email' => 'beneficiary@support-bridge.local',
                'name' => 'Lina Mohammad Qudeih',
                'national_id' => '933794008',
                'phone' => '0599222221',
                'gender' => 'female',
                'family_size' => 5,
                'address' => 'Tal Al-Hawa, Gaza',
                'geographic_location' => 'Gaza',
                'humanitarian_condition' => 'displaced_household',
                'status' => 'platform_verified',
                'date_of_birth' => now()->subYears(32)->toDateString(),
                'submitted_at' => now()->subDays(30),
                'ngo_verified_at' => now()->subDays(25),
                'platform_verified_at' => now()->subDays(22),
                'family_members' => [
                    [
                        'full_name' => 'Sara Ahmad Qudeih',
                        'national_id' => '555000001',
                        'email' => 'sara.member@example.test',
                        'gender' => 'female',
                        'date_of_birth' => now()->subYears(12)->toDateString(),
                        'phone' => null,
                        'alternative_phone' => null,
                        'relation' => 'daughter',
                        'has_chronic_disease' => false,
                        'disease_type' => null,
                        'has_disability' => false,
                        'disability_type' => null,
                        'status' => 'complete',
                    ],
                    [
                        'full_name' => 'Mahmoud Ahmad Qudeih',
                        'national_id' => '555000002',
                        'email' => null,
                        'gender' => 'male',
                        'date_of_birth' => now()->subYears(9)->toDateString(),
                        'phone' => null,
                        'alternative_phone' => null,
                        'relation' => 'son',
                        'has_chronic_disease' => false,
                        'disease_type' => null,
                        'has_disability' => false,
                        'disability_type' => null,
                        'status' => 'complete',
                    ],
                ],
                'documents' => [
                    [
                        'type' => 'identity_card',
                        'path' => 'demo/beneficiaries/lina/identity-card.pdf',
                        'status' => 'approved',
                        'verified_at' => now()->subDays(24),
                    ],
                    [
                        'type' => 'family_book',
                        'path' => 'demo/beneficiaries/lina/family-book.pdf',
                        'status' => 'approved',
                        'verified_at' => now()->subDays(23),
                    ],
                ],
            ],
            [
                'email' => 'ahmad.beneficiary@support-bridge.local',
                'name' => 'Ahmad Sameer Abu Naser',
                'national_id' => '788507878',
                'phone' => '0599222222',
                'gender' => 'male',
                'family_size' => 7,
                'address' => 'Al-Amal district, Khan Younis',
                'geographic_location' => 'Khan Younis',
                'humanitarian_condition' => 'large_family',
                'status' => 'platform_verified',
                'date_of_birth' => now()->subYears(38)->toDateString(),
                'submitted_at' => now()->subDays(36),
                'ngo_verified_at' => now()->subDays(31),
                'platform_verified_at' => now()->subDays(27),
                'family_members' => [
                    [
                        'full_name' => 'Huda Khaled Abu Naser',
                        'national_id' => '555000003',
                        'email' => null,
                        'gender' => 'female',
                        'date_of_birth' => now()->subYears(34)->toDateString(),
                        'phone' => '0599333331',
                        'alternative_phone' => null,
                        'relation' => 'spouse',
                        'has_chronic_disease' => false,
                        'disease_type' => null,
                        'has_disability' => false,
                        'disability_type' => null,
                        'status' => 'complete',
                    ],
                    [
                        'full_name' => 'Omar Ahmad Abu Naser',
                        'national_id' => '555000004',
                        'email' => null,
                        'gender' => 'male',
                        'date_of_birth' => now()->subYears(15)->toDateString(),
                        'phone' => null,
                        'alternative_phone' => null,
                        'relation' => 'son',
                        'has_chronic_disease' => false,
                        'disease_type' => null,
                        'has_disability' => true,
                        'disability_type' => 'hearing_support',
                        'status' => 'complete',
                    ],
                ],
                'documents' => [
                    [
                        'type' => 'identity_card',
                        'path' => 'demo/beneficiaries/ahmad/identity-card.pdf',
                        'status' => 'approved',
                        'verified_at' => now()->subDays(26),
                    ],
                    [
                        'type' => 'residence_proof',
                        'path' => 'demo/beneficiaries/ahmad/residence-proof.pdf',
                        'status' => 'pending',
                        'verified_at' => null,
                    ],
                    [
                        'type' => 'school_report',
                        'path' => 'demo/beneficiaries/ahmad/omar-school-report.pdf',
                        'status' => 'approved',
                        'verified_at' => now()->subDays(20),
                        'family_member_national_id' => '555000004',
                    ],
                ],
            ],
            [
                'email' => 'mariam.beneficiary@support-bridge.local',
                'name' => 'Mariam Adel Al Masri',
                'national_id' => '444444444',
                'phone' => '0599222223',
                'gender' => 'female',
                'family_size' => 4,
                'address' => 'Shaboura, Rafah',
                'geographic_location' => 'Rafah',
                'humanitarian_condition' => 'medical_need',
                'status' => 'ngo_verified',
                'date_of_birth' => now()->subYears(29)->toDateString(),
                'submitted_at' => now()->subDays(18),
                'ngo_verified_at' => now()->subDays(12),
                'platform_verified_at' => null,
                'family_members' => [
                    [
                        'full_name' => 'Yousef Adel Al Masri',
                        'national_id' => '555000005',
                        'email' => null,
                        'gender' => 'male',
                        'date_of_birth' => now()->subYears(6)->toDateString(),
                        'phone' => null,
                        'alternative_phone' => null,
                        'relation' => 'son',
                        'has_chronic_disease' => true,
                        'disease_type' => 'respiratory_condition',
                        'has_disability' => false,
                        'disability_type' => null,
                        'status' => 'complete',
                    ],
                ],
                'documents' => [
                    [
                        'type' => 'identity_card',
                        'path' => 'demo/beneficiaries/mariam/identity-card.pdf',
                        'status' => 'approved',
                        'verified_at' => now()->subDays(11),
                    ],
                    [
                        'type' => 'medical_report',
                        'path' => 'demo/beneficiaries/mariam/medical-report.pdf',
                        'status' => 'approved',
                        'verified_at' => now()->subDays(10),
                        'family_member_national_id' => '555000005',
                    ],
                ],
            ],
            [
                'email' => 'omar.beneficiary@support-bridge.local',
                'name' => 'Omar Fadi Dabbour',
                'national_id' => '555555555',
                'phone' => '0599222224',
                'gender' => 'male',
                'family_size' => 6,
                'address' => 'Al-Baraka, Deir al-Balah',
                'geographic_location' => 'Deir al-Balah',
                'humanitarian_condition' => 'large_family',
                'status' => 'platform_verified',
                'date_of_birth' => now()->subYears(41)->toDateString(),
                'submitted_at' => now()->subDays(42),
                'ngo_verified_at' => now()->subDays(35),
                'platform_verified_at' => now()->subDays(30),
                'family_members' => [
                    [
                        'full_name' => 'Rasha Omar Dabbour',
                        'national_id' => '555000006',
                        'email' => null,
                        'gender' => 'female',
                        'date_of_birth' => now()->subYears(37)->toDateString(),
                        'phone' => '0599333332',
                        'alternative_phone' => null,
                        'relation' => 'spouse',
                        'has_chronic_disease' => false,
                        'disease_type' => null,
                        'has_disability' => false,
                        'disability_type' => null,
                        'status' => 'complete',
                    ],
                ],
                'documents' => [
                    [
                        'type' => 'identity_card',
                        'path' => 'demo/beneficiaries/omar/identity-card.pdf',
                        'status' => 'approved',
                        'verified_at' => now()->subDays(29),
                    ],
                    [
                        'type' => 'residence_proof',
                        'path' => 'demo/beneficiaries/omar/residence-proof.pdf',
                        'status' => 'approved',
                        'verified_at' => now()->subDays(28),
                    ],
                ],
            ],
            [
                'email' => 'reem.beneficiary@support-bridge.local',
                'name' => 'Reem Kayed Sayed',
                'national_id' => '666666666',
                'phone' => '0599222225',
                'gender' => 'female',
                'family_size' => 4,
                'address' => 'Bani Suheila, Khan Younis',
                'geographic_location' => 'Khan Younis',
                'humanitarian_condition' => 'displaced_household',
                'status' => 'platform_verified',
                'date_of_birth' => now()->subYears(27)->toDateString(),
                'submitted_at' => now()->subDays(21),
                'ngo_verified_at' => now()->subDays(17),
                'platform_verified_at' => now()->subDays(14),
                'family_members' => [
                    [
                        'full_name' => 'Kayed Sayed',
                        'national_id' => '555000007',
                        'email' => null,
                        'gender' => 'male',
                        'date_of_birth' => now()->subYears(58)->toDateString(),
                        'phone' => null,
                        'alternative_phone' => null,
                        'relation' => 'father',
                        'has_chronic_disease' => true,
                        'disease_type' => 'diabetes',
                        'has_disability' => false,
                        'disability_type' => null,
                        'status' => 'complete',
                    ],
                ],
                'documents' => [
                    [
                        'type' => 'identity_card',
                        'path' => 'demo/beneficiaries/reem/identity-card.pdf',
                        'status' => 'approved',
                        'verified_at' => now()->subDays(13),
                    ],
                    [
                        'type' => 'family_book',
                        'path' => 'demo/beneficiaries/reem/family-book.pdf',
                        'status' => 'approved',
                        'verified_at' => now()->subDays(13),
                    ],
                ],
            ],
            [
                'email' => 'yousef.beneficiary@support-bridge.local',
                'name' => 'Yousef Khaled Baraka',
                'national_id' => '777777777',
                'phone' => '0599222226',
                'gender' => 'male',
                'family_size' => 4,
                'address' => 'Zeitoun, Gaza',
                'geographic_location' => 'Gaza',
                'humanitarian_condition' => 'medical_need',
                'status' => 'submitted',
                'date_of_birth' => now()->subYears(35)->toDateString(),
                'submitted_at' => now()->subDays(7),
                'ngo_verified_at' => null,
                'platform_verified_at' => null,
                'family_members' => [
                    [
                        'full_name' => 'Maha Yousef Baraka',
                        'national_id' => '555000008',
                        'email' => null,
                        'gender' => 'female',
                        'date_of_birth' => now()->subYears(4)->toDateString(),
                        'phone' => null,
                        'alternative_phone' => null,
                        'relation' => 'daughter',
                        'has_chronic_disease' => false,
                        'disease_type' => null,
                        'has_disability' => false,
                        'disability_type' => null,
                        'status' => 'complete',
                    ],
                ],
                'documents' => [
                    [
                        'type' => 'identity_card',
                        'path' => 'demo/beneficiaries/yousef/identity-card.pdf',
                        'status' => 'pending',
                        'verified_at' => null,
                    ],
                    [
                        'type' => 'medical_report',
                        'path' => 'demo/beneficiaries/yousef/medical-report.pdf',
                        'status' => 'pending',
                        'verified_at' => null,
                    ],
                ],
            ],
            [
                'email' => 'salma.beneficiary@support-bridge.local',
                'name' => 'Salma Nidal Hamdan',
                'national_id' => '888888888',
                'phone' => '0599222227',
                'gender' => 'female',
                'family_size' => 3,
                'address' => 'Jabalia Camp, North Gaza',
                'geographic_location' => 'North Gaza',
                'humanitarian_condition' => 'displaced_household',
                'status' => 'rejected',
                'date_of_birth' => now()->subYears(31)->toDateString(),
                'submitted_at' => now()->subDays(16),
                'ngo_verified_at' => null,
                'platform_verified_at' => null,
                'rejection_reason' => 'Missing supporting household documents.',
                'family_members' => [
                    [
                        'full_name' => 'Nidal Hamdan',
                        'national_id' => '555000009',
                        'email' => null,
                        'gender' => 'male',
                        'date_of_birth' => now()->subYears(10)->toDateString(),
                        'phone' => null,
                        'alternative_phone' => null,
                        'relation' => 'son',
                        'has_chronic_disease' => false,
                        'disease_type' => null,
                        'has_disability' => false,
                        'disability_type' => null,
                        'status' => 'complete',
                    ],
                ],
                'documents' => [
                    [
                        'type' => 'identity_card',
                        'path' => 'demo/beneficiaries/salma/identity-card.pdf',
                        'status' => 'approved',
                        'verified_at' => now()->subDays(15),
                    ],
                    [
                        'type' => 'residence_proof',
                        'path' => 'demo/beneficiaries/salma/residence-proof.pdf',
                        'status' => 'rejected',
                        'verified_at' => now()->subDays(12),
                    ],
                ],
            ],
        ] as $definition) {
            $beneficiaries[$definition['email']] = $this->beneficiary($definition);
        }

        return $beneficiaries;
    }

    /**
     * @param  array<string, Institution>  $institutions
     * @param  array<string, Representative>  $representatives
     * @param  array<string, Beneficiary>  $beneficiaries
     * @return array<string, AidProject>
     */
    private function seedProjects(array $institutions, array $representatives, array $beneficiaries): array
    {
        $projects = [];

        foreach ([
            'winter' => [
                'code' => 'WINTER-2026-GAZA',
                'institution' => 'pra',
                'representative' => 'mohammed',
                'name' => 'Winter Relief 2026',
                'type' => 'food_and_blankets',
                'description' => 'Food parcels, blankets, and hygiene kits for displaced households.',
                'target_region' => 'Gaza',
                'eligibility_criteria' => [
                    'status' => 'platform_verified',
                    'family_size_min' => 4,
                    'conditions' => ['displaced_household', 'large_family'],
                ],
                'distribution_quantity' => 1,
                'starts_at' => now()->subDays(10),
                'ends_at' => now()->addDays(20),
                'status' => 'active',
                'assignments' => [
                    'beneficiary@support-bridge.local' => 'eligible',
                    'omar.beneficiary@support-bridge.local' => 'eligible',
                    'yousef.beneficiary@support-bridge.local' => 'pending_verification',
                ],
                'distributions' => [
                    [
                        'beneficiary_email' => 'beneficiary@support-bridge.local',
                        'representative' => 'mohammed',
                        'status' => 'confirmed',
                        'proof_photo_path' => 'demo/proofs/winter-2026-lina.jpg',
                        'signature_path' => null,
                        'gps_latitude' => 31.5017000,
                        'gps_longitude' => 34.4668000,
                        'delivered_at' => now()->subDays(2),
                    ],
                    [
                        'beneficiary_email' => 'omar.beneficiary@support-bridge.local',
                        'representative' => 'mohammed',
                        'status' => 'confirmed',
                        'proof_photo_path' => 'demo/proofs/winter-2026-omar.jpg',
                        'signature_path' => null,
                        'gps_latitude' => 31.4183000,
                        'gps_longitude' => 34.3500000,
                        'delivered_at' => now()->subDays(1),
                    ],
                ],
                'appointments' => [
                    [
                        'beneficiary_email' => 'yousef.beneficiary@support-bridge.local',
                        'scheduled_at' => now()->addDays(4)->setTime(11, 0),
                        'location' => 'Gaza main distribution point',
                        'status' => 'scheduled',
                    ],
                ],
            ],
            'school' => [
                'code' => 'SCHOOL-2026-KHAN',
                'institution' => 'hope',
                'representative' => 'dana',
                'name' => 'Back To School 2026',
                'type' => 'education_support',
                'description' => 'School bags, uniforms, and learning kits for verified households.',
                'target_region' => 'Khan Younis',
                'eligibility_criteria' => [
                    'status' => 'platform_verified',
                    'conditions' => ['large_family', 'displaced_household'],
                ],
                'distribution_quantity' => 1,
                'starts_at' => now()->subDays(6),
                'ends_at' => now()->addDays(14),
                'status' => 'active',
                'assignments' => [
                    'ahmad.beneficiary@support-bridge.local' => 'eligible',
                    'reem.beneficiary@support-bridge.local' => 'eligible',
                ],
                'distributions' => [
                    [
                        'beneficiary_email' => 'ahmad.beneficiary@support-bridge.local',
                        'representative' => 'dana',
                        'status' => 'confirmed',
                        'proof_photo_path' => 'demo/proofs/school-2026-ahmad.jpg',
                        'signature_path' => null,
                        'gps_latitude' => 31.3460000,
                        'gps_longitude' => 34.3060000,
                        'delivered_at' => now()->subDays(1),
                    ],
                ],
                'appointments' => [
                    [
                        'beneficiary_email' => 'reem.beneficiary@support-bridge.local',
                        'scheduled_at' => now()->addDays(3)->setTime(9, 30),
                        'location' => 'Khan Younis school support center',
                        'status' => 'scheduled',
                    ],
                ],
            ],
            'clinic' => [
                'code' => 'CLINIC-2026-RAFAH',
                'institution' => 'hope',
                'representative' => 'basel',
                'name' => 'Mobile Clinic Outreach',
                'type' => 'medical_support',
                'description' => 'Primary care support and medicine vouchers for urgent cases.',
                'target_region' => 'Rafah',
                'eligibility_criteria' => [
                    'status' => 'ngo_verified',
                    'conditions' => ['medical_need'],
                ],
                'distribution_quantity' => 1,
                'starts_at' => now()->subDays(15),
                'ends_at' => now()->subDays(2),
                'status' => 'completed',
                'assignments' => [
                    'mariam.beneficiary@support-bridge.local' => 'eligible',
                ],
                'distributions' => [
                    [
                        'beneficiary_email' => 'mariam.beneficiary@support-bridge.local',
                        'representative' => 'basel',
                        'status' => 'confirmed',
                        'proof_photo_path' => 'demo/proofs/clinic-2026-mariam.jpg',
                        'signature_path' => null,
                        'gps_latitude' => 31.2969000,
                        'gps_longitude' => 34.2436000,
                        'delivered_at' => now()->subDays(4),
                    ],
                ],
                'appointments' => [],
            ],
            'shelter' => [
                'code' => 'SHELTER-2026-NORTH',
                'institution' => 'pra',
                'representative' => 'rana',
                'name' => 'Shelter Repair Assessment',
                'type' => 'housing_support',
                'description' => 'Initial shelter assessment and repair registration for vulnerable families.',
                'target_region' => 'North Gaza',
                'eligibility_criteria' => [
                    'status' => 'submitted',
                    'conditions' => ['displaced_household'],
                ],
                'distribution_quantity' => 1,
                'starts_at' => now()->addDays(5),
                'ends_at' => now()->addDays(25),
                'status' => 'draft',
                'assignments' => [
                    'salma.beneficiary@support-bridge.local' => 'pending_verification',
                    'yousef.beneficiary@support-bridge.local' => 'pending_verification',
                ],
                'distributions' => [],
                'appointments' => [],
            ],
        ] as $key => $definition) {
            $project = AidProject::updateOrCreate([
                'code' => $definition['code'],
            ], [
                'institution_id' => $institutions[$definition['institution']]->id,
                'representative_id' => $representatives[$definition['representative']]->id,
                'name' => $definition['name'],
                'type' => $definition['type'],
                'description' => $definition['description'],
                'target_region' => $definition['target_region'],
                'eligibility_criteria' => $definition['eligibility_criteria'],
                'distribution_quantity' => $definition['distribution_quantity'],
                'starts_at' => $definition['starts_at'],
                'ends_at' => $definition['ends_at'],
                'status' => $definition['status'],
            ]);

            $this->syncAssignments($project, $definition['assignments'], $beneficiaries);
            $this->syncDistributions($project, $definition['distributions'], $beneficiaries, $representatives);
            $this->syncAppointments($project, $definition['appointments'], $beneficiaries);

            $projects[$key] = $project;
        }

        return $projects;
    }

    /**
     * @param  array<string, Institution>  $institutions
     * @param  array<string, Representative>  $representatives
     * @param  array<string, Beneficiary>  $beneficiaries
     */
    private function seedNotifications(array $institutions, array $representatives, array $beneficiaries): void
    {
        $userEmails = [
            'admin@support-bridge.local',
            'association@support-bridge.local',
            'education@support-bridge.local',
            'representative@support-bridge.local',
            'representative.education@support-bridge.local',
            'beneficiary@support-bridge.local',
            'ahmad.beneficiary@support-bridge.local',
            'mariam.beneficiary@support-bridge.local',
        ];

        $users = User::whereIn('email', $userEmails)->get()->keyBy('email');

        Notification::whereIn('user_id', $users->pluck('id'))->delete();

        $definitions = [
            'admin@support-bridge.local' => [
                ['type' => 'news', 'title' => 'Daily review queue updated', 'body' => '2 institutions and 3 beneficiary records need admin attention.'],
                ['type' => 'warning', 'title' => 'Suspended institution alert', 'body' => $institutions['north']->name.' is still suspended and awaiting follow-up.'],
            ],
            'association@support-bridge.local' => [
                ['type' => 'news', 'title' => 'Winter Relief list refreshed', 'body' => 'The Gaza winter campaign now includes verified and pending beneficiary groups.'],
                ['type' => 'message', 'title' => 'Representative check-in', 'body' => $representatives['mohammed']->user->name.' confirmed two deliveries yesterday.'],
            ],
            'education@support-bridge.local' => [
                ['type' => 'news', 'title' => 'School kits prepared', 'body' => 'Two families are assigned to the Back To School campaign in Khan Younis.'],
                ['type' => 'message', 'title' => 'Clinic report received', 'body' => $representatives['basel']->user->name.' uploaded the latest outreach summary.'],
            ],
            'representative@support-bridge.local' => [
                ['type' => 'news', 'title' => 'Route updated', 'body' => 'Your Gaza route now includes Lina and Omar for final delivery confirmation.'],
                ['type' => 'message', 'title' => 'Distribution confirmed', 'body' => 'Two proof photos were accepted for the Winter Relief campaign.'],
            ],
            'representative.education@support-bridge.local' => [
                ['type' => 'news', 'title' => 'School campaign reminder', 'body' => 'Reem has an upcoming appointment in three days.'],
            ],
            'beneficiary@support-bridge.local' => [
                ['type' => 'news', 'title' => 'Account ready', 'body' => 'Your profile is verified and your latest winter aid delivery is recorded.'],
                ['type' => 'message', 'title' => 'Appointment reminder', 'body' => 'Keep your QR code ready for any future appointment updates.'],
            ],
            'ahmad.beneficiary@support-bridge.local' => [
                ['type' => 'news', 'title' => 'School support confirmed', 'body' => 'Your household is included in the Back To School 2026 campaign.'],
            ],
            'mariam.beneficiary@support-bridge.local' => [
                ['type' => 'news', 'title' => 'Medical file reviewed', 'body' => 'Your medical support documents were accepted by the field team.'],
            ],
        ];

        foreach ($definitions as $email => $items) {
            $user = $users->get($email);

            if (! $user) {
                continue;
            }

            foreach ($items as $item) {
                Notification::create([
                    'user_id' => $user->id,
                    'type' => $item['type'],
                    'title' => $item['title'],
                    'body' => $item['body'],
                ]);
            }
        }
    }

    /**
     * @param  array<string, AidProject>  $projects
     * @param  array<string, Institution>  $institutions
     * @param  array<string, Beneficiary>  $beneficiaries
     */
    private function seedAuditLogs(array $projects, array $institutions, array $beneficiaries): void
    {
        AuditLog::where('action', 'like', 'seed.%')->delete();

        AuditLog::create([
            'actor_user_id' => $this->platformAdmin->id,
            'action' => 'seed.database.refreshed',
            'metadata' => [
                'institutions' => count($institutions),
                'beneficiaries' => count($beneficiaries),
                'projects' => count($projects),
            ],
        ]);

        AuditLog::create([
            'actor_user_id' => $this->platformAdmin->id,
            'action' => 'seed.projects.loaded',
            'metadata' => [
                'active_projects' => collect($projects)->where('status', 'active')->count(),
                'completed_projects' => collect($projects)->where('status', 'completed')->count(),
            ],
        ]);

        AuditLog::create([
            'actor_user_id' => $this->platformAdmin->id,
            'action' => 'seed.notifications.created',
            'metadata' => [
                'users_notified' => 8,
            ],
        ]);
    }

    private function representative(Institution $institution, array $data): Representative
    {
        $user = User::updateOrCreate([
            'email' => $data['email'],
        ], [
            'name' => $data['name'],
            'phone' => $data['phone'],
            'role' => User::ROLE_REPRESENTATIVE,
            'status' => $data['user_status'] ?? 'active',
            'institution_id' => $institution->id,
            'password' => 'password',
        ]);

        return Representative::updateOrCreate([
            'user_id' => $user->id,
        ], [
            'institution_id' => $institution->id,
            'region' => $data['region'],
            'status' => $data['status'],
        ]);
    }

    private function beneficiary(array $data): Beneficiary
    {
        $user = User::updateOrCreate([
            'email' => $data['email'],
        ], [
            'name' => $data['name'],
            'phone' => $data['phone'],
            'role' => User::ROLE_BENEFICIARY,
            'status' => 'active',
            'password' => 'password',
        ]);

        $household = Household::updateOrCreate([
            'code' => 'HH-'.$data['national_id'],
        ], [
            'address' => $data['address'],
            'geographic_location' => $data['geographic_location'],
            'family_size' => $data['family_size'],
            'metadata' => [
                'seeded' => true,
                'condition' => $data['humanitarian_condition'],
                'updated_by' => 'database_seeder',
            ],
        ]);

        $beneficiary = Beneficiary::updateOrCreate([
            'national_id' => $data['national_id'],
        ], [
            'uuid' => (string) Str::uuid(),
            'user_id' => $user->id,
            'household_id' => $household->id,
            'full_name' => $data['name'],
            'passport_number' => null,
            'phone' => $data['phone'],
            'date_of_birth' => $data['date_of_birth'],
            'gender' => $data['gender'],
            'family_size' => $data['family_size'],
            'address' => $data['address'],
            'geographic_location' => $data['geographic_location'],
            'humanitarian_condition' => $data['humanitarian_condition'],
            'household_information' => [
                'housing' => 'temporary_shelter',
                'seeded' => true,
                'notes' => 'Realistic demo household profile',
            ],
            'status' => $data['status'],
            'submitted_at' => $data['submitted_at'],
            'ngo_verified_at' => $data['ngo_verified_at'],
            'platform_verified_at' => $data['platform_verified_at'],
            'rejection_reason' => $data['rejection_reason'] ?? null,
        ]);

        $beneficiary->qrCode()->updateOrCreate([
            'beneficiary_id' => $beneficiary->id,
        ], [
            'token' => (string) Str::uuid(),
            'active' => $data['status'] !== 'rejected',
            'expires_at' => null,
        ]);

        $familyMembers = $this->syncFamilyMembers($beneficiary, $data['family_members'] ?? []);
        $this->syncDocuments($beneficiary, $familyMembers, $data['documents'] ?? []);

        return $beneficiary;
    }

    /**
     * @param  array<int, array<string, mixed>>  $members
     * @return Collection<string, FamilyMember>
     */
    private function syncFamilyMembers(Beneficiary $beneficiary, array $members): Collection
    {
        FamilyMember::where('beneficiary_id', $beneficiary->id)->delete();

        return collect($members)
            ->map(function (array $member) use ($beneficiary): FamilyMember {
                return FamilyMember::create([
                    'beneficiary_id' => $beneficiary->id,
                    'full_name' => $member['full_name'],
                    'national_id' => $member['national_id'],
                    'email' => $member['email'],
                    'gender' => $member['gender'],
                    'date_of_birth' => $member['date_of_birth'],
                    'phone' => $member['phone'],
                    'alternative_phone' => $member['alternative_phone'],
                    'relation' => $member['relation'],
                    'has_chronic_disease' => $member['has_chronic_disease'],
                    'disease_type' => $member['disease_type'],
                    'has_disability' => $member['has_disability'],
                    'disability_type' => $member['disability_type'],
                    'status' => $member['status'],
                ]);
            })
            ->keyBy('national_id');
    }

    /**
     * @param  Collection<string, FamilyMember>  $familyMembers
     * @param  array<int, array<string, mixed>>  $documents
     */
    private function syncDocuments(Beneficiary $beneficiary, Collection $familyMembers, array $documents): void
    {
        Document::where('beneficiary_id', $beneficiary->id)->delete();

        foreach ($documents as $document) {
            $status = $document['status'];

            Document::create([
                'beneficiary_id' => $beneficiary->id,
                'family_member_id' => isset($document['family_member_national_id'])
                    ? $familyMembers->get($document['family_member_national_id'])?->id
                    : null,
                'institution_id' => null,
                'type' => $document['type'],
                'path' => $document['path'],
                'status' => $status,
                'verified_by' => in_array($status, ['approved', 'rejected'], true) ? $this->platformAdmin->id : null,
                'verified_at' => $document['verified_at'],
            ]);
        }
    }

    /**
     * @param  array<string, string>  $assignments
     * @param  array<string, Beneficiary>  $beneficiaries
     */
    private function syncAssignments(AidProject $project, array $assignments, array $beneficiaries): void
    {
        $beneficiaryIds = [];

        foreach ($assignments as $email => $status) {
            $beneficiary = $beneficiaries[$email] ?? null;

            if (! $beneficiary) {
                continue;
            }

            $beneficiaryIds[] = $beneficiary->id;

            $project->assignments()->updateOrCreate([
                'beneficiary_id' => $beneficiary->id,
            ], [
                'status' => $status,
            ]);
        }

        if ($beneficiaryIds === []) {
            $project->assignments()->delete();
            return;
        }

        $project->assignments()->whereNotIn('beneficiary_id', $beneficiaryIds)->delete();
    }

    /**
     * @param  array<int, array<string, mixed>>  $distributions
     * @param  array<string, Beneficiary>  $beneficiaries
     * @param  array<string, Representative>  $representatives
     */
    private function syncDistributions(AidProject $project, array $distributions, array $beneficiaries, array $representatives): void
    {
        $beneficiaryIds = [];

        foreach ($distributions as $distribution) {
            $beneficiary = $beneficiaries[$distribution['beneficiary_email']] ?? null;
            $representative = $representatives[$distribution['representative']] ?? null;

            if (! $beneficiary || ! $representative) {
                continue;
            }

            $beneficiaryIds[] = $beneficiary->id;

            AidDistribution::updateOrCreate([
                'aid_project_id' => $project->id,
                'beneficiary_id' => $beneficiary->id,
            ], [
                'representative_id' => $representative->id,
                'status' => $distribution['status'],
                'proof_photo_path' => $distribution['proof_photo_path'],
                'signature_path' => $distribution['signature_path'],
                'gps_latitude' => $distribution['gps_latitude'],
                'gps_longitude' => $distribution['gps_longitude'],
                'delivered_at' => $distribution['delivered_at'],
            ]);
        }

        if ($beneficiaryIds === []) {
            AidDistribution::where('aid_project_id', $project->id)->delete();
            return;
        }

        AidDistribution::where('aid_project_id', $project->id)
            ->whereNotIn('beneficiary_id', $beneficiaryIds)
            ->delete();
    }

    /**
     * @param  array<int, array<string, mixed>>  $appointments
     * @param  array<string, Beneficiary>  $beneficiaries
     */
    private function syncAppointments(AidProject $project, array $appointments, array $beneficiaries): void
    {
        $beneficiaryIds = [];

        foreach ($appointments as $appointment) {
            $beneficiary = $beneficiaries[$appointment['beneficiary_email']] ?? null;

            if (! $beneficiary) {
                continue;
            }

            $beneficiaryIds[] = $beneficiary->id;

            Appointment::updateOrCreate([
                'beneficiary_id' => $beneficiary->id,
                'aid_project_id' => $project->id,
            ], [
                'scheduled_at' => $appointment['scheduled_at'],
                'location' => $appointment['location'],
                'status' => $appointment['status'],
            ]);
        }

        if ($beneficiaryIds === []) {
            Appointment::where('aid_project_id', $project->id)->delete();
            return;
        }

        Appointment::where('aid_project_id', $project->id)
            ->whereNotIn('beneficiary_id', $beneficiaryIds)
            ->delete();
    }
}
