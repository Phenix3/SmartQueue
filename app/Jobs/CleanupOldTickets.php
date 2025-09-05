<?php

namespace App\Jobs;

use App\Models\Ticket;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class CleanupOldTickets implements ShouldQueue
{
    use Queueable;

    public function __construct(
        private int $daysOld = 30
    ) {}

    public function handle(): void
    {
        $cutoffDate = now()->subDays($this->daysOld);
        
        $deletedCount = Ticket::where('created_at', '<', $cutoffDate)
            ->whereIn('status', [
                \App\TicketStatus::DONE,
                \App\TicketStatus::NO_SHOW,
                \App\TicketStatus::CANCELLED
            ])
            ->delete();

        Log::info('Old tickets cleanup completed', [
            'deleted_count' => $deletedCount,
            'cutoff_date' => $cutoffDate->toDateString(),
            'days_old' => $this->daysOld,
        ]);
    }

    public function tags(): array
    {
        return ['cleanup', 'maintenance'];
    }
}
