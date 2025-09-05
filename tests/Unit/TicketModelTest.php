<?php

use App\Models\Ticket;
use App\Models\Service;
use App\Models\Site;
use App\Models\Organization;
use App\Models\Counter;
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
});

it('creates a ticket with proper relationships', function () {
    $ticket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::PENDING,
        'channel' => TicketChannel::KIOSK,
    ]);

    expect($ticket->site)->toBeInstanceOf(Site::class)
        ->and($ticket->service)->toBeInstanceOf(Service::class)
        ->and($ticket->site->id)->toBe($this->site->id)
        ->and($ticket->service->id)->toBe($this->service->id);
});

it('correctly casts enum properties', function () {
    $ticket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::PENDING,
        'channel' => TicketChannel::WEB,
    ]);

    expect($ticket->status)->toBeInstanceOf(TicketStatus::class)
        ->and($ticket->channel)->toBeInstanceOf(TicketChannel::class)
        ->and($ticket->status)->toBe(TicketStatus::PENDING)
        ->and($ticket->channel)->toBe(TicketChannel::WEB);
});

it('can be called when in pending status', function () {
    $ticket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::PENDING,
    ]);

    expect($ticket->canBeCalled())->toBeTrue();
});

it('cannot be called when not in pending status', function () {
    $ticket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::CALLED,
    ]);

    expect($ticket->canBeCalled())->toBeFalse();
});

it('can be marked done when called or in service', function () {
    $calledTicket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::CALLED,
    ]);

    $inServiceTicket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::IN_SERVICE,
    ]);

    expect($calledTicket->canBeDone())->toBeTrue()
        ->and($inServiceTicket->canBeDone())->toBeTrue();
});

it('cannot be marked done when not in appropriate status', function () {
    $pendingTicket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::PENDING,
    ]);

    expect($pendingTicket->canBeDone())->toBeFalse();
});

it('can be transferred when in pending or called status', function () {
    $pendingTicket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::PENDING,
    ]);

    $calledTicket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::CALLED,
    ]);

    expect($pendingTicket->canBeTransferred())->toBeTrue()
        ->and($calledTicket->canBeTransferred())->toBeTrue();
});

it('cannot be transferred when finished', function () {
    $finishedTicket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::DONE,
    ]);

    expect($finishedTicket->canBeTransferred())->toBeFalse();
});

it('correctly identifies finished status', function () {
    $doneTicket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::DONE,
    ]);

    $noShowTicket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::NO_SHOW,
    ]);

    $cancelledTicket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::CANCELLED,
    ]);

    $pendingTicket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'status' => TicketStatus::PENDING,
    ]);

    expect($doneTicket->isFinished())->toBeTrue()
        ->and($noShowTicket->isFinished())->toBeTrue()
        ->and($cancelledTicket->isFinished())->toBeTrue()
        ->and($pendingTicket->isFinished())->toBeFalse();
});

it('generates QR code URL correctly', function () {
    $ticket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'number' => 'URO-001',
    ]);

    $qrUrl = $ticket->qr_url;

    expect($qrUrl)->toContain('qr-server.com')
        ->and($qrUrl)->toContain('URO-001');
});

it('calculates wait time correctly when called', function () {
    $ticket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'created_at' => now()->subMinutes(15),
        'called_at' => now()->subMinutes(5),
    ]);

    expect($ticket->wait_time)->toBe(10);
});

it('returns null wait time when not called', function () {
    $ticket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'created_at' => now()->subMinutes(15),
        'called_at' => null,
    ]);

    expect($ticket->wait_time)->toBeNull();
});

it('calculates service time correctly when finished', function () {
    $ticket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'called_at' => now()->subMinutes(10),
        'finished_at' => now()->subMinutes(3),
    ]);

    expect($ticket->service_time)->toBe(7);
});

it('returns null service time when not finished', function () {
    $ticket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'called_at' => now()->subMinutes(10),
        'finished_at' => null,
    ]);

    expect($ticket->service_time)->toBeNull();
});

it('has counter relationship when assigned', function () {
    $ticket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'counter_id' => $this->counter->id,
    ]);

    expect($ticket->counter)->toBeInstanceOf(Counter::class)
        ->and($ticket->counter->id)->toBe($this->counter->id);
});

it('returns null counter when not assigned', function () {
    $ticket = Ticket::factory()->create([
        'site_id' => $this->site->id,
        'service_id' => $this->service->id,
        'counter_id' => null,
    ]);

    expect($ticket->counter)->toBeNull();
});
