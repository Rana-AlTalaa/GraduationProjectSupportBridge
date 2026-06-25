<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('family_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('beneficiary_id')->constrained('beneficiaries')->cascadeOnDelete();
            $table->string('full_name');
            $table->string('national_id')->unique();
            $table->string('email')->nullable();
            $table->string('gender');
            $table->date('date_of_birth');
            $table->string('phone')->nullable();
            $table->string('alternative_phone')->nullable();
            $table->string('relation');
            $table->boolean('has_chronic_disease')->default(false);
            $table->string('disease_type')->nullable();
            $table->boolean('has_disability')->default(false);
            $table->string('disability_type')->nullable();
            $table->string('status')->default('complete')->index();
            $table->timestamps();

            $table->index(['beneficiary_id', 'relation']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('family_members');
    }
};
