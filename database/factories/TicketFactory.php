<?php

namespace Database\Factories;

use App\Models\Site;
use App\Models\Service;
use App\TicketStatus;
use App\TicketChannel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Ticket>
 */
class TicketFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $seq = fake()->numberBetween(1, 100);
        
        return [
            'site_id' => Site::factory(),
            'service_id' => Service::factory(),
            'number' => 'TST-' . str_pad($seq, 3, '0', STR_PAD_LEFT),
            'seq' => $seq,
            'status' => fake()->randomElement(TicketStatus::cases()),
            'priority' => fake()->optional()->numberBetween(1, 999),
            'channel' => fake()->randomElement(TicketChannel::cases()),
            'counter_id' => null,
            'called_at' => null,
            'finished_at' => null,
        ];
    }
}
