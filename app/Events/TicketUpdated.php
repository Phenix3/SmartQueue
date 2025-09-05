<?php

namespace App\Events;

use App\Models\Ticket;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TicketUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public Ticket $ticket,
        public array $changes = []
    ) {}

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel("site.{$this->ticket->site_id}"),
            new PrivateChannel("service.{$this->ticket->service_id}"),
            new PrivateChannel("display.{$this->ticket->site_id}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'ticket.updated';
    }

    public function broadcastWith(): array
    {
        return [
            'ticket' => [
                'id' => $this->ticket->id,
                'number' => $this->ticket->number,
                'service' => [
                    'id' => $this->ticket->service->id,
                    'name' => $this->ticket->service->name,
                    'color' => $this->ticket->service->color,
                ],
                'counter' => $this->ticket->counter ? [
                    'id' => $this->ticket->counter->id,
                    'name' => $this->ticket->counter->name,
                    'number' => $this->ticket->counter->number,
                ] : null,
                'status' => $this->ticket->status->value,
                'priority' => $this->ticket->priority,
                'channel' => $this->ticket->channel->value,
                'created_at' => $this->ticket->created_at->toISOString(),
                'called_at' => $this->ticket->called_at?->toISOString(),
                'finished_at' => $this->ticket->finished_at?->toISOString(),
            ],
            'changes' => $this->changes,
            'site_id' => $this->ticket->site_id,
            'service_id' => $this->ticket->service_id,
            'queue_stats' => [
                'pending_count' => $this->ticket->service->tickets()->where('status', \App\TicketStatus::PENDING)->count(),
                'called_count' => $this->ticket->service->tickets()->where('status', \App\TicketStatus::CALLED)->count(),
            ],
        ];
    }
}
