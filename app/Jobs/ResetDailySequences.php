<?php

namespace App\Jobs;

use App\Models\Service;
use App\Services\QueueService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class ResetDailySequences implements ShouldQueue
{
    use Queueable;

    public function handle(): void
    {
        // This job is scheduled to run daily at midnight
        // The sequence reset is handled automatically in TicketService::getNextSequenceNumber()
        // by checking the date, so this job mainly serves to log and cleanup
        
        $queueService = app(QueueService::class);
        $queueService->resetDailySequences();
        
        // Count active services for logging
        $activeServicesCount = Service::where('is_active', true)->count();
        
        Log::info('Daily sequence reset job completed', [
            'date' => now()->toDateString(),
            'active_services' => $activeServicesCount,
            'execution_time' => now()->toTimeString(),
        ]);
    }

    public function tags(): array
    {
        return ['reset', 'daily', 'maintenance'];
    }
}
