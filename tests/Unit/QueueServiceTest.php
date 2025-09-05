<?php

use App\Models\Service;
use App\Models\Site;
use App\Models\Organization;
use App\Models\Counter;
use App\Models\Ticket;
use App\Models\Announcement;
use App\Services\QueueService;
use App\TicketStatus;
use App\TicketChannel;

uses(\Tests\TestCase::class, \Illuminate\Foundation\Testing\RefreshDatabase::class);

beforeEach(function () {
    $this->organization = Organization::factory()->create();
    $this->site = Site::factory()->create([
        'organization_id' => $this->organization->id,
    ]);
    $this->service = Service::factory()->create([
        'site_id' => $this->site->id,
        'is_active' => true,
        'strategy' => null, // Default FIFO
    ]);
    $this->counter = Counter::factory()->create([
        'site_id' => $this->site->id,
        'is_active' => true,
    ]);
    $this->queueService = app(QueueService::class);
});

it('gets next ticket using FIFO strategy', function () {
    $ticket1 = Ticket::factory()->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::PENDING,
        'created_at' => now()->subMinutes(10),
    ]);
    
    $ticket2 = Ticket::factory()->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::PENDING,
        'created_at' => now()->subMinutes(5),
    ]);
    
    $nextTicket = $this->queueService->getNextTicket($this->service->id);
    
    expect($nextTicket->id)->toBe($ticket1->id);
});

it('gets next ticket using priority strategy', function () {
    $this->service->update(['strategy' => ['mode' => 'priority']]);
    
    $lowPriorityTicket = Ticket::factory()->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::PENDING,
        'priority' => 50,
        'created_at' => now()->subMinutes(10),
    ]);
    
    $highPriorityTicket = Ticket::factory()->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::PENDING,
        'priority' => 200,
        'created_at' => now()->subMinutes(5),
    ]);
    
    $nextTicket = $this->queueService->getNextTicket($this->service->id);
    
    expect($nextTicket->id)->toBe($highPriorityTicket->id);
});

it('gets next ticket using weighted strategy with high priority selection', function () {
    $this->service->update(['strategy' => [
        'mode' => 'weighted',
        'weights' => ['high' => 100, 'normal' => 0] // Force high priority
    ]]);
    
    $normalTicket = Ticket::factory()->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::PENDING,
        'priority' => 50,
        'created_at' => now()->subMinutes(10),
    ]);
    
    $highPriorityTicket = Ticket::factory()->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::PENDING,
        'priority' => 150,
        'created_at' => now()->subMinutes(5),
    ]);
    
    $nextTicket = $this->queueService->getNextTicket($this->service->id);
    
    expect($nextTicket->id)->toBe($highPriorityTicket->id);
});

it('returns null when no pending tickets available', function () {
    $nextTicket = $this->queueService->getNextTicket($this->service->id);
    
    expect($nextTicket)->toBeNull();
});

it('gets site queue status correctly', function () {
    // Create multiple services
    $service2 = Service::factory()->create([
        'site_id' => $this->site->id,
        'is_active' => true,
    ]);
    
    // Create tickets with different statuses
    Ticket::factory()->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::PENDING,
    ]);
    
    Ticket::factory()->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::CALLED,
        'counter_id' => $this->counter->id,
        'called_at' => now(),
    ]);
    
    Ticket::factory()->create([
        'service_id' => $service2->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::PENDING,
    ]);
    
    $status = $this->queueService->getSiteQueueStatus($this->site->id);
    
    expect($status['site_id'])->toBe($this->site->id)
        ->and($status['site_name'])->toBe($this->site->name)
        ->and($status['total_waiting'])->toBe(2)
        ->and(count($status['queues']))->toBe(2);
    
    $firstServiceQueue = collect($status['queues'])->where('service_id', $this->service->id)->first();
    expect($firstServiceQueue['pending_count'])->toBe(1)
        ->and($firstServiceQueue['called_count'])->toBe(1);
});

it('gets display data with recent tickets and announcements', function () {
    // Create announcements
    Announcement::factory()->create([
        'site_id' => $this->site->id,
        'is_active' => true,
        'title' => 'Test Announcement',
    ]);
    
    // Create tickets
    $ticket = Ticket::factory()->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::CALLED,
        'counter_id' => $this->counter->id,
        'called_at' => now(),
    ]);
    
    $displayData = $this->queueService->getDisplayData($this->site->id);
    
    expect($displayData)->toHaveKeys(['queue_status', 'recent_tickets', 'announcements'])
        ->and($displayData['recent_tickets'])->toHaveCount(1)
        ->and($displayData['announcements'])->toHaveCount(1);
});

it('calculates estimated wait time correctly', function () {
    // Create historical tickets with known service times
    for ($i = 0; $i < 3; $i++) {
        Ticket::factory()->create([
            'service_id' => $this->service->id,
            'site_id' => $this->site->id,
            'status' => TicketStatus::DONE,
            'called_at' => now()->subMinutes(20),
            'finished_at' => now()->subMinutes(15), // 5 minutes service time
        ]);
    }
    
    // Create pending tickets
    Ticket::factory()->count(4)->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::PENDING,
    ]);
    
    $queueStatus = $this->queueService->getSiteQueueStatus($this->site->id);
    $serviceQueue = collect($queueStatus['queues'])->first();
    
    expect($serviceQueue['estimated_wait'])->toBe(20); // 4 pending * 5 min avg
});

it('gets service metrics for date range', function () {
    $from = now()->startOfDay();
    $to = now()->endOfDay();
    
    // Create tickets with different statuses
    Ticket::factory()->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::DONE,
        'created_at' => $from->addHour(),
        'called_at' => $from->addHour()->addMinutes(5),
        'finished_at' => $from->addHour()->addMinutes(10),
    ]);
    
    Ticket::factory()->create([
        'service_id' => $this->service->id,
        'site_id' => $this->site->id,
        'status' => TicketStatus::NO_SHOW,
        'created_at' => $from->addHours(2),
        'called_at' => $from->addHours(2)->addMinutes(3),
        'finished_at' => $from->addHours(2)->addMinutes(8),
    ]);
    
    $metrics = $this->queueService->getServiceMetrics($this->service->id, $from, $to);
    
    expect($metrics['service_id'])->toBe($this->service->id)
        ->and($metrics['total_tickets'])->toBe(2)
        ->and($metrics['completed_tickets'])->toBe(1)
        ->and($metrics['no_show_tickets'])->toBe(1)
        ->and($metrics['completion_rate'])->toBe(50.0)
        ->and($metrics['no_show_rate'])->toBe(50.0)
        ->and($metrics['avg_wait_time_minutes'])->toBe(4.0) // (5+3)/2
        ->and($metrics['avg_service_time_minutes'])->toBe(4.0); // (5+5)/2
});

it('returns zero metrics when no tickets in range', function () {
    $from = now()->subDays(2)->startOfDay();
    $to = now()->subDays(2)->endOfDay();
    
    $metrics = $this->queueService->getServiceMetrics($this->service->id, $from, $to);
    
    expect($metrics['total_tickets'])->toBe(0)
        ->and($metrics['completion_rate'])->toBe(0)
        ->and($metrics['no_show_rate'])->toBe(0)
        ->and($metrics['avg_wait_time_minutes'])->toBeNull()
        ->and($metrics['avg_service_time_minutes'])->toBeNull();
});

it('resets daily sequences correctly', function () {
    // This method mainly logs, so we test it doesn't throw errors
    expect(fn() => $this->queueService->resetDailySequences())
        ->not->toThrow();
});
