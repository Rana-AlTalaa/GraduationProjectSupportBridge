<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('documents', function (Blueprint $table): void {
            if (! Schema::hasColumn('documents', 'family_member_id')) {
                $table->foreignId('family_member_id')
                    ->nullable()
                    ->after('beneficiary_id')
                    ->constrained('family_members')
                    ->cascadeOnDelete();

                $table->index(['beneficiary_id', 'family_member_id']);
            }
        });
    }

    public function down(): void
    {
        Schema::table('documents', function (Blueprint $table): void {
            if (Schema::hasColumn('documents', 'family_member_id')) {
                $table->dropConstrainedForeignId('family_member_id');
            }
        });
    }
};
