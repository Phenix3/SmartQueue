<?php

namespace App\Models;

use App\DeviceType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Device extends Model
{
    use HasFactory;
    protected $fillable = [
        'site_id',
        'name',
        'type',
        'identifier',
        'location',
        'is_active',
        'token',
        'last_seen_at',
        'ip_address',
        'settings',
    ];

    protected function casts(): array
    {
        return [
            'type' => DeviceType::class,
            'is_active' => 'boolean',
            'last_seen_at' => 'datetime',
            'settings' => 'array',
        ];
    }

    public function site(): BelongsTo
    {
        return $this->belongsTo(Site::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(Event::class);
    }

    public function isOnline(): bool
    {
        return $this->last_seen_at && $this->last_seen_at->diffInMinutes() < 5;
    }
}
