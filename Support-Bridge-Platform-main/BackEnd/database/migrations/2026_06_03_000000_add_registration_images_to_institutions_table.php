<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('institutions', function (Blueprint $table) {
            $table->string('commercial_register_image_path')->nullable()->after('address');
            $table->string('logo_image_path')->nullable()->after('commercial_register_image_path');
            $table->string('work_license_image_path')->nullable()->after('logo_image_path');
        });
    }

    public function down(): void
    {
        Schema::table('institutions', function (Blueprint $table) {
            $table->dropColumn([
                'commercial_register_image_path',
                'logo_image_path',
                'work_license_image_path',
            ]);
        });
    }
};
