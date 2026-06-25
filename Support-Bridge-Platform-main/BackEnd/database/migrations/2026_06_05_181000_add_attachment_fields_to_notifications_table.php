<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->string('attachment_name')->nullable()->after('body');
            $table->string('attachment_path')->nullable()->after('attachment_name');
            $table->string('attachment_mime')->nullable()->after('attachment_path');
        });
    }

    public function down(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->dropColumn(['attachment_name', 'attachment_path', 'attachment_mime']);
        });
    }
};
