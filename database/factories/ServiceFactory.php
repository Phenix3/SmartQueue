<?php

namespace Database\Factories;

use App\Models\Site;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Service>
 */
class ServiceFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $services = ['Urologie', 'Néphrologie', 'Résultats', 'Cardiologie', 'Dermatologie'];
        $codes = ['URO', 'NEP', 'RES', 'CAR', 'DER'];
        $colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
        
        $index = fake()->numberBetween(0, 4);
        
        return [
            'site_id' => Site::factory(),
            'name' => $services[$index],
            'short_code' => $codes[$index],
            'description' => fake()->sentence(),
            'color' => $colors[$index],
            'estimated_wait_minutes' => fake()->numberBetween(5, 30),
            'strategy' => null,
            'is_active' => true,
        ];
    }
}
