<?php

namespace App\Jobs;

use App\Models\Service;
use App\Services\QueueService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class CalculateServiceStats implements ShouldQueue
{
    use Queueable;

    public function __construct(
        private ?int $serviceId = null
    ) {}

    public function handle(): void
    {
        $queueService = app(QueueService::class);
        $services = $this->serviceId 
            ? Service::where('id', $this->serviceId)->get()
            : Service::where('is_active', true)->get();

        $totalServices = 0;
        $totalStatsCalculated = 0;

        foreach ($services as $service) {
            $totalServices++;
            
            // Calculate daily metrics for the service
            $from = now()->startOfDay();
            $to = now()->endOfDay();
            
            $metrics = $queueService->getServiceMetrics($service->id, $from, $to);
            
            // Cache the metrics for 5 minutes
            $cacheKey = "service_stats_{$service->id}_" . $from->format('Y-m-d');
            Cache::put($cacheKey, $metrics, 300);
            
            // Update service with average wait time if we have data
            if ($metrics['avg_service_time_minutes']) {
                $service->update([
                    'estimated_wait_minutes' => (int) $metrics['avg_service_time_minutes']
                ]);
            }
            
            $totalStatsCalculated++;
        }

        Log::info('Service stats calculation completed', [
            'total_services' => $totalServices,
            'stats_calculated' => $totalStatsCalculated,
            'specific_service_id' => $this->serviceId,
        ]);
    }

    public function tags(): array
    {
        return ['stats', 'maintenance'];
    }
}
