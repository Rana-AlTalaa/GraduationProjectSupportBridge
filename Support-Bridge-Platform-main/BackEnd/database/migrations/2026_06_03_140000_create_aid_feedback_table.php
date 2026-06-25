<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('aid_feedback', function (Blueprint $table) {
            $table->id();
            $table->foreignId('aid_project_id')->constrained('aid_projects')->cascadeOnDelete();
            $table->foreignId('beneficiary_id')->constrained('beneficiaries')->cascadeOnDelete();
            $table->foreignId('representative_id')->nullable()->constrained('representatives')->nullOnDelete();
            $table->foreignId('institution_id')->nullable()->constrained('institutions')->nullOnDelete();
            $table->foreignId('aid_distribution_id')->nullable()->constrained('aid_distributions')->nullOnDelete();
            $table->unsignedTinyInteger('rating');
            $table->json('features')->nullable();
            $table->text('comment')->nullable();
            $table->timestamps();

            $table->unique(['aid_project_id', 'beneficiary_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aid_feedback');
    }
};
