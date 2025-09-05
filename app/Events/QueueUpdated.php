<?php

namespace App\Events;

use App\Models\Site;
use App\Services\QueueService;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class QueueUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public int $siteId,
        public ?int $serviceId = null
    ) {}

    public function broadcastOn(): array
    {
        $channels = [
            new PrivateChannel("site.{$this->siteId}"),
            new PrivateChannel("display.{$this->siteId}"),
        ];

        if ($this->serviceId) {
            $channels[] = new PrivateChannel("service.{$this->serviceId}");
        }

        return $channels;
    }

    public function broadcastAs(): string
    {
        return 'queue.updated';
    }

    public function broadcastWith(): array
    {
        $queueService = app(QueueService::class);
        $queueStatus = $queueService->getSiteQueueStatus($this->siteId);

        return [
            'site_id' => $this->siteId,
            'service_id' => $this->serviceId,
            'queue_status' => $queueStatus,
            'timestamp' => now()->toISOString(),
        ];
    }
}
