<?php

namespace Database\Seeders;

use App\UserRole;
use App\Models\Site;
use App\Models\User;
use App\Models\Counter;
use App\Models\Service;
use App\Models\Organization;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Créer une organisation
        $organization = Organization::create([
            'name' => 'Centre Médical de Test',
        ]);

        // 2. Créer un site
        $site = Site::create([
            'organization_id' => $organization->id,
            'name' => 'Site Principal',
            'short_code' => 'MAIN',
            'settings' => [
                'theme_color' => '#059669',
                'max_tickets_per_day' => 500,
                'opening_hours' => '08:00-18:00',
            ],
        ]);

        // 3. Créer les services (comme Bioliance et Hôpital Tenon)
        $services = [
            [
                'name' => 'Urologie',
                'short_code' => 'UR',
                'color' => '#059669',
                'strategy' => ['mode' => 'fifo'],
            ],
            [
                'name' => 'Néphrologie', 
                'short_code' => 'NE',
                'color' => '#0284c7',
                'strategy' => ['mode' => 'fifo'],
            ],
            [
                'name' => 'Résultats',
                'short_code' => 'RE',
                'color' => '#7c3aed',
                'strategy' => ['mode' => 'fifo'],
            ],
        ];

        foreach ($services as $serviceData) {
            Service::create([
                'site_id' => $site->id,
                'name' => $serviceData['name'],
                'short_code' => $serviceData['short_code'],
                'color' => $serviceData['color'],
                'strategy' => $serviceData['strategy'],
                'is_active' => true,
            ]);
        }

        // 4. Créer des guichets
        $counters = [
            ['name' => 'Guichet 1', 'number' => 1],
            ['name' => 'Guichet 2', 'number' => 2],
            ['name' => 'Guichet 3', 'number' => 3],
        ];

        foreach ($counters as $counterData) {
            Counter::create([
                'site_id' => $site->id,
                'name' => $counterData['name'],
                'number' => $counterData['number'],
                'is_active' => true,
            ]);
        }

        // 5. Créer les utilisateurs
        User::create([
            'name' => 'Admin Principal',
            'email' => 'admin@smartqueue.com',
            'password' => Hash::make('password'),
            'role' => UserRole::ADMIN,
            'site_id' => $site->id,
        ]);

        User::create([
            'name' => 'Agent Test',
            'email' => 'agent@smartqueue.com', 
            'password' => Hash::make('password'),
            'role' => UserRole::AGENT,
            'site_id' => $site->id,
        ]);

        User::create([
            'name' => 'Agent 2',
            'email' => 'agent2@smartqueue.com',
            'password' => Hash::make('password'), 
            'role' => UserRole::AGENT,
            'site_id' => $site->id,
        ]);

        // 6. Message de bienvenue
        $site->announcements()->create([
            'message' => 'Bienvenue au système de gestion de file d\'attente SmartQueue !',
            'is_active' => true,
        ]);
    }
}