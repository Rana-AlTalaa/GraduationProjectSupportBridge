<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->foreignId('sender_user_id')->nullable()->after('user_id')->constrained('users')->nullOnDelete();
            $table->foreignId('institution_id')->nullable()->after('sender_user_id')->constrained('institutions')->nullOnDelete();
            $table->foreignId('representative_id')->nullable()->after('institution_id')->constrained('representatives')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->dropConstrainedForeignId('representative_id');
            $table->dropConstrainedForeignId('institution_id');
            $table->dropConstrainedForeignId('sender_user_id');
        });
    }
};
