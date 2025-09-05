<?php

namespace Database\Factories;

use App\Models\Site;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Announcement>
 */
class AnnouncementFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'site_id' => Site::factory(),
            'title' => fake()->sentence(),
            'content' => fake()->text(200),
            'type' => fake()->randomElement(['info', 'warning', 'urgent']),
            'is_active' => fake()->boolean(80),
            'starts_at' => fake()->optional()->dateTimeBetween('-1 week', '+1 week'),
            'ends_at' => fake()->optional()->dateTimeBetween('+1 week', '+1 month'),
        ];
    }
}
