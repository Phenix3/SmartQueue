<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\Service;
use App\Models\Counter;
use App\TicketStatus;
use App\TicketChannel;
use App\Events\TicketCreated;
use App\Events\TicketUpdated;
use App\Events\QueueUpdated;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class TicketService
{
    public function createTicket(int $serviceId, TicketChannel $channel = TicketChannel::KIOSK, ?int $priority = null): Ticket
    {
        return DB::transaction(function () use ($serviceId, $channel, $priority) {
            $service = Service::with('site')->findOrFail($serviceId);
            
            if (!$service->is_active) {
                throw new \Exception('Service not active');
            }

            // Générer le numéro de séquence pour aujourd'hui
            $seq = $this->getNextSequenceNumber($serviceId);
            
            // Générer le numéro de ticket
            $ticketNumber = $service->short_code . '-' . str_pad($seq, 3, '0', STR_PAD_LEFT);

            $ticket = Ticket::create([
                'site_id' => $service->site_id,
                'service_id' => $serviceId,
                'number' => $ticketNumber,
                'seq' => $seq,
                'status' => TicketStatus::PENDING,
                'priority' => $priority,
                'channel' => $channel,
            ]);

            Log::info('Ticket created', [
                'ticket_id' => $ticket->id,
                'number' => $ticket->number,
                'service' => $service->name,
                'channel' => $channel->value,
            ]);

            // Dispatch events for real-time updates
            TicketCreated::dispatch($ticket->load(['site', 'service']));
            QueueUpdated::dispatch($ticket->site_id, $ticket->service_id);

            return $ticket->load(['site', 'service']);
        });
    }

    public function callTicket(int $ticketId, int $counterId): Ticket
    {
        return DB::transaction(function () use ($ticketId, $counterId) {
            $ticket = Ticket::findOrFail($ticketId);
            $counter = Counter::findOrFail($counterId);

            if (!$ticket->canBeCalled()) {
                throw new \Exception('Ticket cannot be called in current status: ' . $ticket->status->value);
            }

            if ($counter->site_id !== $ticket->site_id) {
                throw new \Exception('Counter does not belong to the same site as ticket');
            }

            $oldStatus = $ticket->status;
            
            $ticket->update([
                'status' => TicketStatus::CALLED,
                'counter_id' => $counterId,
                'called_at' => now(),
            ]);

            Log::info('Ticket called', [
                'ticket_id' => $ticket->id,
                'number' => $ticket->number,
                'counter' => $counter->name,
            ]);

            // Dispatch events for real-time updates
            TicketUpdated::dispatch($ticket->load(['site', 'service', 'counter']), [
                'status' => ['from' => $oldStatus->value, 'to' => TicketStatus::CALLED->value],
                'counter_id' => ['from' => null, 'to' => $counterId],
                'called_at' => ['from' => null, 'to' => now()->toISOString()],
            ]);
            QueueUpdated::dispatch($ticket->site_id, $ticket->service_id);

            return $ticket->load(['site', 'service', 'counter']);
        });
    }

    public function markTicketDone(int $ticketId): Ticket
    {
        return DB::transaction(function () use ($ticketId) {
            $ticket = Ticket::findOrFail($ticketId);

            if (!$ticket->canBeDone()) {
                throw new \Exception('Ticket cannot be marked as done in current status: ' . $ticket->status->value);
            }

            $oldStatus = $ticket->status;
            
            $ticket->update([
                'status' => TicketStatus::DONE,
                'finished_at' => now(),
            ]);

            Log::info('Ticket completed', [
                'ticket_id' => $ticket->id,
                'number' => $ticket->number,
            ]);

            // Dispatch events for real-time updates
            TicketUpdated::dispatch($ticket->load(['site', 'service', 'counter']), [
                'status' => ['from' => $oldStatus->value, 'to' => TicketStatus::DONE->value],
                'finished_at' => ['from' => null, 'to' => now()->toISOString()],
            ]);
            QueueUpdated::dispatch($ticket->site_id, $ticket->service_id);

            return $ticket->load(['site', 'service', 'counter']);
        });
    }

    public function markTicketNoShow(int $ticketId): Ticket
    {
        return DB::transaction(function () use ($ticketId) {
            $ticket = Ticket::findOrFail($ticketId);

            if ($ticket->status !== TicketStatus::CALLED) {
                throw new \Exception('Only called tickets can be marked as no-show');
            }

            $ticket->update([
                'status' => TicketStatus::NO_SHOW,
                'finished_at' => now(),
            ]);

            Log::info('Ticket marked as no-show', [
                'ticket_id' => $ticket->id,
                'number' => $ticket->number,
            ]);

            // Dispatch events for real-time updates
            TicketUpdated::dispatch($ticket->load(['site', 'service', 'counter']), [
                'status' => ['from' => TicketStatus::CALLED->value, 'to' => TicketStatus::NO_SHOW->value],
                'finished_at' => ['from' => null, 'to' => now()->toISOString()],
            ]);
            QueueUpdated::dispatch($ticket->site_id, $ticket->service_id);

            return $ticket->load(['site', 'service', 'counter']);
        });
    }

    public function transferTicket(int $ticketId, int $newServiceId): Ticket
    {
        return DB::transaction(function () use ($ticketId, $newServiceId) {
            $ticket = Ticket::findOrFail($ticketId);
            $newService = Service::findOrFail($newServiceId);

            if (!$ticket->canBeTransferred()) {
                throw new \Exception('Ticket cannot be transferred in current status: ' . $ticket->status->value);
            }

            if ($newService->site_id !== $ticket->site_id) {
                throw new \Exception('Cannot transfer ticket to service in different site');
            }

            $oldServiceId = $ticket->service_id;
            $oldStatus = $ticket->status;
            
            $ticket->update([
                'service_id' => $newServiceId,
                'status' => TicketStatus::PENDING,
                'counter_id' => null,
                'called_at' => null,
            ]);

            Log::info('Ticket transferred', [
                'ticket_id' => $ticket->id,
                'number' => $ticket->number,
                'from_service' => $ticket->service->name,
                'to_service' => $newService->name,
            ]);

            // Dispatch events for both old and new services
            TicketUpdated::dispatch($ticket->load(['site', 'service']), [
                'service_id' => ['from' => $oldServiceId, 'to' => $newServiceId],
                'status' => ['from' => $oldStatus->value, 'to' => TicketStatus::PENDING->value],
                'counter_id' => ['from' => $ticket->counter_id, 'to' => null],
                'called_at' => ['from' => $ticket->called_at, 'to' => null],
            ]);
            QueueUpdated::dispatch($ticket->site_id, $oldServiceId);
            QueueUpdated::dispatch($ticket->site_id, $newServiceId);

            return $ticket->load(['site', 'service']);
        });
    }

    public function cancelTicket(int $ticketId): Ticket
    {
        $ticket = Ticket::findOrFail($ticketId);

        if (in_array($ticket->status, [TicketStatus::DONE, TicketStatus::NO_SHOW, TicketStatus::CANCELLED])) {
            throw new \Exception('Ticket is already finished');
        }

        $oldStatus = $ticket->status;
        
        $ticket->update([
            'status' => TicketStatus::CANCELLED,
            'finished_at' => now(),
        ]);

        Log::info('Ticket cancelled', [
            'ticket_id' => $ticket->id,
            'number' => $ticket->number,
        ]);

        // Dispatch events for real-time updates
        TicketUpdated::dispatch($ticket->load(['site', 'service']), [
            'status' => ['from' => $oldStatus->value, 'to' => TicketStatus::CANCELLED->value],
            'finished_at' => ['from' => null, 'to' => now()->toISOString()],
        ]);
        QueueUpdated::dispatch($ticket->site_id, $ticket->service_id);

        return $ticket->load(['site', 'service']);
    }

    private function getNextSequenceNumber(int $serviceId): int
    {
        $today = now()->startOfDay();
        
        $lastTicket = Ticket::where('service_id', $serviceId)
            ->where('created_at', '>=', $today)
            ->orderByDesc('seq')
            ->first();

        return $lastTicket ? $lastTicket->seq + 1 : 1;
    }

    public function getServiceStats(int $serviceId): array
    {
        $service = Service::findOrFail($serviceId);
        
        return [
            'pending' => $service->tickets()->where('status', TicketStatus::PENDING)->count(),
            'called' => $service->tickets()->where('status', TicketStatus::CALLED)->count(),
            'in_service' => $service->tickets()->where('status', TicketStatus::IN_SERVICE)->count(),
            'done_today' => $service->tickets()
                ->where('status', TicketStatus::DONE)
                ->whereDate('finished_at', now()->toDateString())
                ->count(),
            'no_show_today' => $service->tickets()
                ->where('status', TicketStatus::NO_SHOW)
                ->whereDate('finished_at', now()->toDateString())
                ->count(),
        ];
    }

    public function getEstimatedWaitTime(int $serviceId): ?int
    {
        $pendingCount = Ticket::where('service_id', $serviceId)
            ->where('status', TicketStatus::PENDING)
            ->count();

        if ($pendingCount === 0) {
            return 0;
        }

        // Temps moyen de traitement sur les 10 derniers tickets terminés
        $avgServiceTime = Ticket::where('service_id', $serviceId)
            ->whereNotNull('called_at')
            ->whereNotNull('finished_at')
            ->latest('finished_at')
            ->limit(10)
            ->get()
            ->average(function ($ticket) {
                return $ticket->called_at->diffInMinutes($ticket->finished_at);
            });

        // Si pas d'historique, estimer 5 minutes par ticket
        $avgServiceTime = $avgServiceTime ?: 5;

        return (int) ($pendingCount * $avgServiceTime);
    }
}