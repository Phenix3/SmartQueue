<?php

namespace App\Events;

use App\Models\Announcement;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AnnouncementUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public Announcement $announcement,
        public string $action = 'updated' // created, updated, deleted
    ) {}

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel("site.{$this->announcement->site_id}"),
            new PrivateChannel("display.{$this->announcement->site_id}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'announcement.updated';
    }

    public function broadcastWith(): array
    {
        return [
            'announcement' => [
                'id' => $this->announcement->id,
                'title' => $this->announcement->title,
                'content' => $this->announcement->content,
                'type' => $this->announcement->type,
                'is_active' => $this->announcement->is_active,
                'starts_at' => $this->announcement->starts_at?->toISOString(),
                'ends_at' => $this->announcement->ends_at?->toISOString(),
                'created_at' => $this->announcement->created_at->toISOString(),
                'updated_at' => $this->announcement->updated_at->toISOString(),
            ],
            'action' => $this->action,
            'site_id' => $this->announcement->site_id,
            'timestamp' => now()->toISOString(),
        ];
    }
}
