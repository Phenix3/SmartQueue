<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Service extends Model
{
    use HasFactory;
    protected $fillable = [
        'site_id',
        'name',
        'short_code',
        'strategy',
        'is_active',
        'color',
    ];

    protected function casts(): array
    {
        return [
            'strategy' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function site(): BelongsTo
    {
        return $this->belongsTo(Site::class);
    }

    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class);
    }

    public function pendingTickets(): HasMany
    {
        return $this->hasMany(Ticket::class)->where('status', 'PENDING');
    }

    public function calledTickets(): HasMany
    {
        return $this->hasMany(Ticket::class)->where('status', 'CALLED');
    }

    public function getWaitingCountAttribute(): int
    {
        return $this->pendingTickets()->count();
    }

    public function getNextSequenceNumber(): int
    {
        $today = now()->startOfDay();
        $lastTicket = $this->tickets()
            ->where('created_at', '>=', $today)
            ->orderByDesc('seq')
            ->first();

        return $lastTicket ? $lastTicket->seq + 1 : 1;
    }
}