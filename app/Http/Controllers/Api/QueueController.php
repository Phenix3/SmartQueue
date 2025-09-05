<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\QueueService;
use App\Models\Site;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class QueueController extends Controller
{
    public function __construct(
        private QueueService $queueService
    ) {}

    public function getSiteStatus(Site $site): JsonResponse
    {
        $status = $this->queueService->getSiteQueueStatus($site->id);

        return response()->json([
            'success' => true,
            'data' => $status
        ]);
    }

    public function getDisplayData(Site $site): JsonResponse
    {
        $displayData = $this->queueService->getDisplayData($site->id);

        return response()->json([
            'success' => true,
            'data' => $displayData
        ]);
    }

    public function getServiceMetrics(Request $request, int $serviceId): JsonResponse
    {
        $validated = $request->validate([
            'from' => 'nullable|date',
            'to' => 'nullable|date|after_or_equal:from',
        ]);

        $from = $validated['from'] ? \Carbon\Carbon::parse($validated['from']) : null;
        $to = $validated['to'] ? \Carbon\Carbon::parse($validated['to']) : null;

        $metrics = $this->queueService->getServiceMetrics($serviceId, $from, $to);

        return response()->json([
            'success' => true,
            'data' => $metrics
        ]);
    }

    public function getNextTicket(int $serviceId): JsonResponse
    {
        try {
            $nextTicket = $this->queueService->getNextTicket($serviceId);

            return response()->json([
                'success' => true,
                'data' => $nextTicket ? [
                    'id' => $nextTicket->id,
                    'number' => $nextTicket->number,
                    'service' => [
                        'id' => $nextTicket->service->id,
                        'name' => $nextTicket->service->name,
                    ],
                    'priority' => $nextTicket->priority,
                    'created_at' => $nextTicket->created_at->toISOString(),
                ] : null
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }

    public function callNext(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'service_id' => 'required|integer|exists:services,id',
            'counter_id' => 'required|integer|exists:counters,id',
        ]);

        try {
            $nextTicket = $this->queueService->getNextTicketForService($validated['service_id']);
            
            if (!$nextTicket) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucun ticket en attente pour ce service'
                ], 404);
            }

            $calledTicket = app(\App\Services\TicketService::class)->callTicket(
                $nextTicket->id, 
                $validated['counter_id']
            );

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $calledTicket->id,
                    'number' => $calledTicket->number,
                    'status' => $calledTicket->status->value,
                    'counter' => [
                        'id' => $calledTicket->counter->id,
                        'name' => $calledTicket->counter->name,
                        'number' => $calledTicket->counter->number,
                    ],
                    'called_at' => $calledTicket->called_at->toISOString(),
                ],
                'message' => 'Prochain ticket appelé avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }
}
