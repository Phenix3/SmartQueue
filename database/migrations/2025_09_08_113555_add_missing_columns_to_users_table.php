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
        Schema::table('users', function (Blueprint $table) {
            // Ajouter les colonnes manquantes
            $table->boolean('is_active')->default(true)->after('site_id');
            $table->unsignedBigInteger('counter_id')->nullable()->after('is_active');
            $table->timestamp('last_activity_at')->nullable()->after('counter_id');
            
            // Mettre à jour la colonne role pour inclure tous les rôles
            $table->enum('role', ['ADMIN', 'MANAGER', 'OPERATOR', 'AGENT', 'DISPLAY', 'KIOSK'])
                  ->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Supprimer les colonnes ajoutées
            $table->dropColumn(['is_active', 'counter_id', 'last_activity_at']);
            
            // Remettre l'ancienne enum
            $table->enum('role', ['ADMIN', 'AGENT', 'DISPLAY', 'KIOSK'])
                  ->change();
        });
    }
};
