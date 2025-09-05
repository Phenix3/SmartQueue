<?php

use App\Models\Service;
use App\Models\Site;
use App\Models\Organization;
use App\Models\Counter;
use App\Models\Ticket;
use App\Services\TicketService;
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
    ]);
    $this->counter = Counter::factory()->create([
        'site_id' => $this->site->id,
        'is_active' => true,
    ]);
    $this->ticketService = app(TicketService::class);
});

it('creates a ticket successfully', function () {
    $ticket = $this->ticketService->createTicket(
        serviceId: $this->service->id,
        channel: TicketChannel::KIOSK,
        priority: 100
    );

    expect($ticket)->toBeInstanceOf(Ticket::class)
        ->and($ticket->service_id)->toBe($this->service->id)
        ->and($ticket->site_id)->toBe($this->site->id)
        ->and($ticket->status)->toBe(TicketStatus::PENDING)
        ->and($ticket->channel)->toBe(TicketChannel::KIOSK)
        ->and($ticket->priority)->toBe(100)
        ->and($ticket->number)->toStartWith($this->service->short_code);
});

it('generates sequential ticket numbers for same service', function () {
    $ticket1 = $this->ticketService->createTicket($this->service->id);
    $ticket2 = $this->ticketService->createTicket($this->service->id);
    
    expect($ticket1->seq)->toBe(1)
        ->and($ticket2->seq)->toBe(2);
});

it('throws exception when creating ticket for inactive service', function () {
    $this->service->update(['is_active' => false]);
    
    expect(fn() => $this->ticketService->createTicket($this->service->id))
        ->toThrow(Exception::class, 'Service not active');
});

it('calls a ticket successfully', function () {
    $ticket = $this->ticketService->createTicket($this->service->id);
    
    $calledTicket = $this->ticketService->callTicket($ticket->id, $this->counter->id);
    
    expect($calledTicket->status)->toBe(TicketStatus::CALLED)
        ->and($calledTicket->counter_id)->toBe($this->counter->id)
        ->and($calledTicket->called_at)->not->toBeNull();
});

it('throws exception when calling ticket from different site counter', function () {
    $otherSite = Site::factory()->create(['organization_id' => $this->organization->id]);
    $otherCounter = Counter::factory()->create(['site_id' => $otherSite->id]);
    $ticket = $this->ticketService->createTicket($this->service->id);
    
    expect(fn() => $this->ticketService->callTicket($ticket->id, $otherCounter->id))
        ->toThrow(Exception::class, 'Counter does not belong to the same site as ticket');
});

it('marks ticket as done successfully', function () {
    $ticket = $this->ticketService->createTicket($this->service->id);
    $this->ticketService->callTicket($ticket->id, $this->counter->id);
    
    $doneTicket = $this->ticketService->markTicketDone($ticket->id);
    
    expect($doneTicket->status)->toBe(TicketStatus::DONE)
        ->and($doneTicket->finished_at)->not->toBeNull();
});

it('marks ticket as no-show successfully', function () {
    $ticket = $this->ticketService->createTicket($this->service->id);
    $this->ticketService->callTicket($ticket->id, $this->counter->id);
    
    $noShowTicket = $this->ticketService->markTicketNoShow($ticket->id);
    
    expect($noShowTicket->status)->toBe(TicketStatus::NO_SHOW)
        ->and($noShowTicket->finished_at)->not->toBeNull();
});

it('throws exception when marking non-called ticket as no-show', function () {
    $ticket = $this->ticketService->createTicket($this->service->id);
    
    expect(fn() => $this->ticketService->markTicketNoShow($ticket->id))
        ->toThrow(Exception::class, 'Only called tickets can be marked as no-show');
});

it('transfers ticket to another service successfully', function () {
    $newService = Service::factory()->create([
        'site_id' => $this->site->id,
        'is_active' => true,
    ]);
    $ticket = $this->ticketService->createTicket($this->service->id);
    
    $transferredTicket = $this->ticketService->transferTicket($ticket->id, $newService->id);
    
    expect($transferredTicket->service_id)->toBe($newService->id)
        ->and($transferredTicket->status)->toBe(TicketStatus::PENDING)
        ->and($transferredTicket->counter_id)->toBeNull()
        ->and($transferredTicket->called_at)->toBeNull();
});

it('throws exception when transferring to service in different site', function () {
    $otherSite = Site::factory()->create(['organization_id' => $this->organization->id]);
    $otherService = Service::factory()->create(['site_id' => $otherSite->id]);
    $ticket = $this->ticketService->createTicket($this->service->id);
    
    expect(fn() => $this->ticketService->transferTicket($ticket->id, $otherService->id))
        ->toThrow(Exception::class, 'Cannot transfer ticket to service in different site');
});

it('cancels ticket successfully', function () {
    $ticket = $this->ticketService->createTicket($this->service->id);
    
    $cancelledTicket = $this->ticketService->cancelTicket($ticket->id);
    
    expect($cancelledTicket->status)->toBe(TicketStatus::CANCELLED)
        ->and($cancelledTicket->finished_at)->not->toBeNull();
});

it('throws exception when cancelling already finished ticket', function () {
    $ticket = $this->ticketService->createTicket($this->service->id);
    $this->ticketService->cancelTicket($ticket->id);
    
    expect(fn() => $this->ticketService->cancelTicket($ticket->id))
        ->toThrow(Exception::class, 'Ticket is already finished');
});

it('calculates service stats correctly', function () {
    // Create various tickets
    $pendingTicket = $this->ticketService->createTicket($this->service->id);
    $calledTicket = $this->ticketService->createTicket($this->service->id);
    $this->ticketService->callTicket($calledTicket->id, $this->counter->id);
    
    $doneTicket = $this->ticketService->createTicket($this->service->id);
    $this->ticketService->callTicket($doneTicket->id, $this->counter->id);
    $this->ticketService->markTicketDone($doneTicket->id);
    
    $stats = $this->ticketService->getServiceStats($this->service->id);
    
    expect($stats['pending'])->toBe(1)
        ->and($stats['called'])->toBe(1)
        ->and($stats['done_today'])->toBe(1);
});

it('estimates wait time correctly', function () {
    // Create some finished tickets with known service times
    $finishedTickets = collect();
    for ($i = 0; $i < 5; $i++) {
        $ticket = $this->ticketService->createTicket($this->service->id);
        $this->ticketService->callTicket($ticket->id, $this->counter->id);
        
        // Simulate service time by manually setting timestamps
        $ticket->update([
            'called_at' => now()->subMinutes(10),
            'finished_at' => now()->subMinutes(5), // 5 minutes service time
            'status' => TicketStatus::DONE
        ]);
        $finishedTickets->push($ticket);
    }
    
    // Create pending tickets
    $this->ticketService->createTicket($this->service->id);
    $this->ticketService->createTicket($this->service->id);
    
    $estimatedWait = $this->ticketService->getEstimatedWaitTime($this->service->id);
    
    expect($estimatedWait)->toBe(10); // 2 pending * 5 min avg service time
});

it('returns zero wait time when no pending tickets', function () {
    $estimatedWait = $this->ticketService->getEstimatedWaitTime($this->service->id);
    
    expect($estimatedWait)->toBe(0);
});

it('uses default service time when no historical data', function () {
    // Create 3 pending tickets
    $this->ticketService->createTicket($this->service->id);
    $this->ticketService->createTicket($this->service->id);
    $this->ticketService->createTicket($this->service->id);
    
    $estimatedWait = $this->ticketService->getEstimatedWaitTime($this->service->id);
    
    expect($estimatedWait)->toBe(15); // 3 pending * 5 min default
});
