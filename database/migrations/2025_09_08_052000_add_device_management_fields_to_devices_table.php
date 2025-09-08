<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('devices', function (Blueprint $table) {
            $table->string('name')->after('site_id');
            $table->string('identifier')->unique()->after('type');
            $table->string('location')->nullable()->after('identifier');
            $table->boolean('is_active')->default(true)->after('location');
            $table->string('ip_address')->nullable()->after('last_seen_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('devices', function (Blueprint $table) {
            $table->dropColumn(['name', 'identifier', 'location', 'is_active', 'ip_address']);
        });
    }
};
