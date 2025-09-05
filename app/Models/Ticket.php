<?php

namespace App\Models;

use App\TicketStatus;
use App\TicketChannel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ticket extends Model
{
    protected $fillable = [
        'site_id',
        'service_id',
        'number',
        'seq',
        'status',
        'priority',
        'channel',
        'counter_id',
        'called_at',
        'finished_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => TicketStatus::class,
            'channel' => TicketChannel::class,
            'priority' => 'integer',
            'called_at' => 'datetime',
            'finished_at' => 'datetime',
        ];
    }

    public function site(): BelongsTo
    {
        return $this->belongsTo(Site::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function counter(): BelongsTo
    {
        return $this->belongsTo(Counter::class);
    }

    public function pushSubscriptions(): HasMany
    {
        return $this->hasMany(PushSubscription::class);
    }

    public function getQrUrlAttribute(): string
    {
        return route('ticket.show', $this->id);
    }

    public function getWaitTimeAttribute(): ?int
    {
        if ($this->called_at && $this->created_at) {
            return $this->created_at->diffInMinutes($this->called_at);
        }
        return null;
    }

    public function getServiceTimeAttribute(): ?int
    {
        if ($this->finished_at && $this->called_at) {
            return $this->called_at->diffInMinutes($this->finished_at);
        }
        return null;
    }

    public function canBeCalled(): bool
    {
        return $this->status === TicketStatus::PENDING;
    }

    public function canBeDone(): bool
    {
        return in_array($this->status, [TicketStatus::CALLED, TicketStatus::IN_SERVICE]);
    }

    public function canBeTransferred(): bool
    {
        return in_array($this->status, [TicketStatus::CALLED, TicketStatus::IN_SERVICE]);
    }
}