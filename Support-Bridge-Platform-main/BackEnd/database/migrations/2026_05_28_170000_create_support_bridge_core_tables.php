<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('institutions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('owner_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name');
            $table->string('license_number')->nullable()->unique();
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->string('city')->nullable();
            $table->text('address')->nullable();
            $table->string('status')->default('pending')->index();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
        });

        Schema::create('households', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('address');
            $table->string('geographic_location')->nullable();
            $table->unsignedInteger('family_size')->default(1);
            $table->json('metadata')->nullable();
            $table->timestamps();
        });

        Schema::create('beneficiaries', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('household_id')->nullable()->constrained('households')->nullOnDelete();
            $table->string('full_name');
            $table->string('national_id')->unique();
            $table->string('passport_number')->nullable()->unique();
            $table->string('phone')->unique();
            $table->date('date_of_birth');
            $table->string('gender');
            $table->unsignedInteger('family_size');
            $table->string('address');
            $table->string('geographic_location')->nullable();
            $table->string('humanitarian_condition');
            $table->json('household_information')->nullable();
            $table->string('status')->default('draft')->index();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('ngo_verified_at')->nullable();
            $table->timestamp('platform_verified_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamps();

            $table->index(['status', 'geographic_location']);
        });

        Schema::create('representatives', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('institution_id')->constrained('institutions')->cascadeOnDelete();
            $table->string('region')->nullable();
            $table->string('status')->default('available')->index();
            $table->timestamps();
        });

        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('beneficiary_id')->nullable()->constrained('beneficiaries')->cascadeOnDelete();
            $table->foreignId('institution_id')->nullable()->constrained('institutions')->cascadeOnDelete();
            $table->string('type');
            $table->string('path');
            $table->string('status')->default('pending')->index();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
        });

        Schema::create('qr_codes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('beneficiary_id')->constrained('beneficiaries')->cascadeOnDelete();
            $table->uuid('token')->unique();
            $table->boolean('active')->default(true)->index();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });

        Schema::create('aid_projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('institution_id')->constrained('institutions')->cascadeOnDelete();
            $table->foreignId('representative_id')->nullable()->constrained('representatives')->nullOnDelete();
            $table->string('name');
            $table->string('code')->unique();
            $table->string('type');
            $table->text('description')->nullable();
            $table->string('target_region')->nullable();
            $table->json('eligibility_criteria')->nullable();
            $table->unsignedInteger('distribution_quantity')->default(1);
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->string('status')->default('draft')->index();
            $table->timestamps();
        });

        Schema::create('aid_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('aid_project_id')->constrained('aid_projects')->cascadeOnDelete();
            $table->foreignId('beneficiary_id')->constrained('beneficiaries')->cascadeOnDelete();
            $table->string('status')->default('eligible')->index();
            $table->timestamps();

            $table->unique(['aid_project_id', 'beneficiary_id']);
        });

        Schema::create('aid_distributions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('aid_project_id')->constrained('aid_projects')->cascadeOnDelete();
            $table->foreignId('beneficiary_id')->constrained('beneficiaries')->cascadeOnDelete();
            $table->foreignId('representative_id')->constrained('representatives')->cascadeOnDelete();
            $table->string('status')->default('confirmed')->index();
            $table->string('proof_photo_path')->nullable();
            $table->string('signature_path')->nullable();
            $table->decimal('gps_latitude', 10, 7)->nullable();
            $table->decimal('gps_longitude', 10, 7)->nullable();
            $table->timestamp('delivered_at');
            $table->timestamps();

            $table->unique(['aid_project_id', 'beneficiary_id']);
        });

        Schema::create('distribution_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('aid_project_id')->nullable()->constrained('aid_projects')->nullOnDelete();
            $table->foreignId('beneficiary_id')->nullable()->constrained('beneficiaries')->nullOnDelete();
            $table->foreignId('representative_id')->nullable()->constrained('representatives')->nullOnDelete();
            $table->string('qr_token')->nullable();
            $table->string('result')->index();
            $table->string('reason')->nullable();
            $table->string('device_session')->nullable();
            $table->timestamps();
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('type');
            $table->string('title');
            $table->text('body')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('actor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action')->index();
            $table->string('auditable_type')->nullable();
            $table->unsignedBigInteger('auditable_id')->nullable();
            $table->json('metadata')->nullable();
            $table->string('ip_address')->nullable();
            $table->timestamps();

            $table->index(['auditable_type', 'auditable_id']);
        });

        Schema::create('otp_verifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->cascadeOnDelete();
            $table->string('email')->nullable()->index();
            $table->string('phone')->nullable()->index();
            $table->string('code');
            $table->string('purpose');
            $table->timestamp('expires_at');
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('otp_verifications');
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('distribution_attempts');
        Schema::dropIfExists('aid_distributions');
        Schema::dropIfExists('aid_assignments');
        Schema::dropIfExists('aid_projects');
        Schema::dropIfExists('qr_codes');
        Schema::dropIfExists('documents');
        Schema::dropIfExists('representatives');
        Schema::dropIfExists('beneficiaries');
        Schema::dropIfExists('households');
        Schema::dropIfExists('institutions');
    }
};
