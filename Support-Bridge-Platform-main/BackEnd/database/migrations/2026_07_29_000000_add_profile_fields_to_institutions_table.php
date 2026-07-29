<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('institutions', function (Blueprint $table): void {
            $table->date('established_at')->nullable()->after('license_number');
            $table->text('description')->nullable()->after('established_at');
            $table->json('work_fields')->nullable()->after('description');
            $table->string('alternative_phone', 50)->nullable()->after('phone');
            $table->string('website')->nullable()->after('alternative_phone');
            $table->json('social_links')->nullable()->after('website');
            $table->string('governorate', 100)->nullable()->after('city');
            $table->string('district', 150)->nullable()->after('governorate');
            $table->string('street', 255)->nullable()->after('district');
            $table->decimal('latitude', 10, 7)->nullable()->after('address');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
        });
    }

    public function down(): void
    {
        Schema::table('institutions', function (Blueprint $table): void {
            $table->dropColumn([
                'established_at',
                'description',
                'work_fields',
                'alternative_phone',
                'website',
                'social_links',
                'governorate',
                'district',
                'street',
                'latitude',
                'longitude',
            ]);
        });
    }
};