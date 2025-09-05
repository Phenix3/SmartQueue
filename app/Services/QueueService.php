<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\Service;
use App\Models\Site;
use App\TicketStatus;
use Illuminate\Support\Collection;

class QueueService
{
    public function getNextTicket(int $serviceId): ?Ticket
    {
        $service = Service::findOrFail($serviceId);
        $strategy = $service->strategy ?? ['mode' => 'fifo'];

        return match ($strategy['mode'] ?? 'fifo') {
            'weighted' => $this->getNextTicketWeighted($serviceId, $strategy),
            'priority' => $this->getNextTicketPriority($serviceId),
            default => $this->getNextTicketFifo($serviceId),
        };
    }

    private function getNextTicketFifo(int $serviceId): ?Ticket
    {
        return Ticket::where('service_id', $serviceId)
            ->where('status', TicketStatus::PENDING)
            ->orderBy('created_at')
            ->first();
    }

    private function getNextTicketPriority(int $serviceId): ?Ticket
    {
        return Ticket::where('service_id', $serviceId)
            ->where('status', TicketStatus::PENDING)
            ->orderByDesc('priority')
            ->orderBy('created_at')
            ->first();
    }

    private function getNextTicketWeighted(int $serviceId, array $strategy): ?Ticket
    {
        // Exemple de stratégie pondérée : RDV 80% / Sans RDV 20%
        $weights = $strategy['weights'] ?? ['high' => 80, 'normal' => 20];
        
        // Générer un nombre aléatoire pour décider de la priorité
        $random = rand(1, 100);
        $useHighPriority = $random <= $weights['high'];

        $query = Ticket::where('service_id', $serviceId)
            ->where('status', TicketStatus::PENDING);

        if ($useHighPriority) {
            // Chercher d'abord les tickets haute priorité
            $ticket = $query->where('priority', '>=', 100)
                ->orderByDesc('priority')
                ->orderBy('created_at')
                ->first();
            
            if ($ticket) {
                return $ticket;
            }
        }

        // Fallback : FIFO normal
        return $query->orderBy('created_at')->first();
    }

    public function getSiteQueueStatus(int $siteId): array
    {
        $site = Site::with(['services', 'counters'])->findOrFail($siteId);
        
        $queues = [];
        foreach ($site->services as $service) {
            $pendingTickets = $service->tickets()
                ->where('status', TicketStatus::PENDING)
                ->orderBy('created_at')
                ->get();

            $calledTickets = $service->tickets()
                ->where('status', TicketStatus::CALLED)
                ->with('counter')
                ->orderBy('called_at')
                ->get();

            $queues[] = [
                'service_id' => $service->id,
                'service_name' => $service->name,
                'service_code' => $service->short_code,
                'service_color' => $service->color,
                'pending_count' => $pendingTickets->count(),
                'called_count' => $calledTickets->count(),
                'next_ticket' => $pendingTickets->first()?->number,
                'estimated_wait' => $this->calculateEstimatedWait($service->id),
                'called_tickets' => $calledTickets->map(fn($ticket) => [
                    'number' => $ticket->number,
                    'counter' => $ticket->counter?->name,
                    'called_at' => $ticket->called_at,
                ]),
            ];
        }

        return [
            'site_id' => $siteId,
            'site_name' => $site->name,
            'updated_at' => now(),
            'queues' => $queues,
            'total_waiting' => collect($queues)->sum('pending_count'),
            'active_counters' => $site->counters()->where('is_active', true)->count(),
        ];
    }

    public function getDisplayData(int $siteId): array
    {
        $queueStatus = $this->getSiteQueueStatus($siteId);
        
        // Récupérer les derniers tickets appelés (pour l'écran TV)
        $recentTickets = Ticket::where('site_id', $siteId)
            ->whereIn('status', [TicketStatus::CALLED, TicketStatus::IN_SERVICE])
            ->with(['service', 'counter'])
            ->orderByDesc('called_at')
            ->limit(10)
            ->get()
            ->map(function ($ticket) {
                return [
                    'id' => $ticket->id,
                    'number' => $ticket->number,
                    'service' => [
                        'name' => $ticket->service->name,
                        'color' => $ticket->service->color,
                    ],
                    'counter' => [
                        'name' => $ticket->counter?->name,
                        'number' => $ticket->counter?->number,
                    ],
                    'status' => $ticket->status->value,
                    'called_at' => $ticket->called_at,
                ];
            });

        return [
            'queue_status' => $queueStatus,
            'recent_tickets' => $recentTickets,
            'announcements' => $this->getActiveAnnouncements($siteId),
        ];
    }

    private function calculateEstimatedWait(int $serviceId): int
    {
        $pendingCount = Ticket::where('service_id', $serviceId)
            ->where('status', TicketStatus::PENDING)
            ->count();

        if ($pendingCount === 0) {
            return 0;
        }

        // Calculer le temps moyen basé sur les 20 derniers tickets traités
        $avgProcessingTime = Ticket::where('service_id', $serviceId)
            ->whereNotNull('called_at')
            ->whereNotNull('finished_at')
            ->latest('finished_at')
            ->limit(20)
            ->get()
            ->average(function ($ticket) {
                return $ticket->called_at->diffInMinutes($ticket->finished_at);
            });

        // Temps par défaut si pas d'historique
        $avgProcessingTime = $avgProcessingTime ?: 8;

        return (int) ($pendingCount * $avgProcessingTime);
    }

    private function getActiveAnnouncements(int $siteId): Collection
    {
        return \App\Models\Announcement::where('site_id', $siteId)
            ->where('is_active', true)
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();
    }

    public function resetDailySequences(): void
    {
        // Cette méthode sera appelée par le scheduler quotidien
        // Pour l'instant, les séquences sont gérées automatiquement par date
        // dans TicketService::getNextSequenceNumber()
        
        \Illuminate\Support\Facades\Log::info('Daily sequence reset completed', [
            'date' => now()->toDateString(),
            'services_count' => Service::where('is_active', true)->count(),
        ]);
    }

    public function getServiceMetrics(int $serviceId, ?\Carbon\Carbon $from = null, ?\Carbon\Carbon $to = null): array
    {
        $from = $from ?? now()->startOfDay();
        $to = $to ?? now()->endOfDay();

        $tickets = Ticket::where('service_id', $serviceId)
            ->whereBetween('created_at', [$from, $to])
            ->whereNotNull('finished_at')
            ->get();

        $totalTickets = $tickets->count();
        $completedTickets = $tickets->where('status', TicketStatus::DONE)->count();
        $noShowTickets = $tickets->where('status', TicketStatus::NO_SHOW)->count();

        $avgWaitTime = $tickets
            ->whereNotNull('called_at')
            ->average(fn($ticket) => $ticket->created_at->diffInMinutes($ticket->called_at));

        $avgServiceTime = $tickets
            ->whereNotNull('called_at')
            ->whereNotNull('finished_at')
            ->average(fn($ticket) => $ticket->called_at->diffInMinutes($ticket->finished_at));

        return [
            'service_id' => $serviceId,
            'period' => [
                'from' => $from->toISOString(),
                'to' => $to->toISOString(),
            ],
            'total_tickets' => $totalTickets,
            'completed_tickets' => $completedTickets,
            'no_show_tickets' => $noShowTickets,
            'completion_rate' => $totalTickets > 0 ? round(($completedTickets / $totalTickets) * 100, 2) : 0,
            'no_show_rate' => $totalTickets > 0 ? round(($noShowTickets / $totalTickets) * 100, 2) : 0,
            'avg_wait_time_minutes' => $avgWaitTime ? round($avgWaitTime, 1) : null,
            'avg_service_time_minutes' => $avgServiceTime ? round($avgServiceTime, 1) : null,
        ];
    }
}