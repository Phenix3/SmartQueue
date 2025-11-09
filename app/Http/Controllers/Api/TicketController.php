<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\TicketService;
use App\Models\Ticket;
use App\TicketChannel;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rules\Enum;

class TicketController extends Controller
{
    public function __construct(
        private TicketService $ticketService
    ) {}

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'service_id' => 'required|integer|exists:services,id',
            'channel' => ['nullable', new Enum(TicketChannel::class)],
            'priority' => 'nullable|integer|min:1|max:999',
        ]);

        try {
            $ticket = $this->ticketService->createTicket(
                serviceId: $validated['service_id'],
                channel: isset($validated['channel']) ? TicketChannel::from($validated['channel']) : TicketChannel::KIOSK,
                priority: $validated['priority'] ?? null
            );

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $ticket->id,
                    'number' => $ticket->number,
                    'service' => [
                        'id' => $ticket->service->id,
                        'name' => $ticket->service->name,
                        'color' => $ticket->service->color,
                    ],
                    'status' => $ticket->status->value,
                    'position' => $this->getQueuePosition($ticket),
                    'estimated_wait_minutes' => $this->ticketService->getEstimatedWaitTime($ticket->service_id),
                    'qr_url' => $ticket->qr_url,
                    'created_at' => $ticket->created_at->toISOString(),
                ],
                'message' => 'Ticket créé avec succès'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }

    public function show(Ticket $ticket): JsonResponse
    {
        $ticket->load(['service', 'counter', 'site']);

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $ticket->id,
                'number' => $ticket->number,
                'service' => [
                    'id' => $ticket->service->id,
                    'name' => $ticket->service->name,
                    'color' => $ticket->service->color,
                ],
                'counter' => $ticket->counter ? [
                    'id' => $ticket->counter->id,
                    'name' => $ticket->counter->name,
                    'number' => $ticket->counter->number,
                ] : null,
                'status' => $ticket->status->value,
                'priority' => $ticket->priority,
                'channel' => $ticket->channel->value,
                'position' => $this->getQueuePosition($ticket),
                'wait_time_minutes' => $ticket->wait_time,
                'service_time_minutes' => $ticket->service_time,
                'created_at' => $ticket->created_at->toISOString(),
                'called_at' => $ticket->called_at?->toISOString(),
                'finished_at' => $ticket->finished_at?->toISOString(),
            ]
        ]);
    }

    public function call(Request $request, Ticket $ticket): JsonResponse
    {
        $validated = $request->validate([
            'counter_id' => 'required|integer|exists:counters,id',
        ]);

        try {
            $updatedTicket = $this->ticketService->callTicket(
                ticketId: $ticket->id,
                counterId: $validated['counter_id']
            );

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $updatedTicket->id,
                    'number' => $updatedTicket->number,
                    'status' => $updatedTicket->status->value,
                    'counter' => [
                        'id' => $updatedTicket->counter->id,
                        'name' => $updatedTicket->counter->name,
                        'number' => $updatedTicket->counter->number,
                    ],
                    'called_at' => $updatedTicket->called_at->toISOString(),
                ],
                'message' => 'Ticket appelé avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }

    public function done(Ticket $ticket): JsonResponse
    {
        try {
            $updatedTicket = $this->ticketService->markTicketDone($ticket->id);

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $updatedTicket->id,
                    'number' => $updatedTicket->number,
                    'status' => $updatedTicket->status->value,
                    'service_time_minutes' => $updatedTicket->service_time,
                    'finished_at' => $updatedTicket->finished_at->toISOString(),
                ],
                'message' => 'Ticket terminé avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }

    public function noShow(Ticket $ticket): JsonResponse
    {
        try {
            $updatedTicket = $this->ticketService->markTicketNoShow($ticket->id);

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $updatedTicket->id,
                    'number' => $updatedTicket->number,
                    'status' => $updatedTicket->status->value,
                    'finished_at' => $updatedTicket->finished_at->toISOString(),
                ],
                'message' => 'Ticket marqué comme absent'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }

    public function transfer(Request $request, Ticket $ticket): JsonResponse
    {
        $validated = $request->validate([
            'service_id' => 'required|integer|exists:services,id',
        ]);

        try {
            $updatedTicket = $this->ticketService->transferTicket(
                ticketId: $ticket->id,
                newServiceId: $validated['service_id']
            );

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $updatedTicket->id,
                    'number' => $updatedTicket->number,
                    'status' => $updatedTicket->status->value,
                    'service' => [
                        'id' => $updatedTicket->service->id,
                        'name' => $updatedTicket->service->name,
                    ],
                ],
                'message' => 'Ticket transféré avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }

    public function cancel(Ticket $ticket): JsonResponse
    {
        try {
            $updatedTicket = $this->ticketService->cancelTicket($ticket->id);

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $updatedTicket->id,
                    'number' => $updatedTicket->number,
                    'status' => $updatedTicket->status->value,
                    'finished_at' => $updatedTicket->finished_at->toISOString(),
                ],
                'message' => 'Ticket annulé avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }

    public function stats(Request $request, Ticket $ticket): JsonResponse
    {
        $stats = $this->ticketService->getServiceStats($ticket->service_id);

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    private function getQueuePosition(Ticket $ticket): ?int
    {
        if ($ticket->status->value !== 'PENDING') {
            return null;
        }

        return Ticket::where('service_id', $ticket->service_id)
            ->where('status', 'PENDING')
            ->where('created_at', '<', $ticket->created_at)
            ->count() + 1;
    }

    public function performAction(Request $request, Ticket $ticket): JsonResponse
    {
        $validated = $request->validate([
            'action' => 'required|string|in:call,complete,no_show,transfer,cancel',
            'counter_id' => 'nullable|integer|exists:counters,id',
            'service_id' => 'nullable|integer|exists:services,id',
        ]);

        try {
            $action = $validated['action'];
            $counterId = $validated['counter_id'] ?? null;
            $serviceId = $validated['service_id'] ?? null;

            switch ($action) {
                case 'call':
                    if (!$counterId) {
                        return response()->json([
                            'success' => false,
                            'message' => 'ID du guichet requis pour l\'action d\'appel'
                        ], 422);
                    }
                    $result = $this->ticketService->callTicket($ticket->id, $counterId);
                    break;

                case 'done':
                    $result = $this->ticketService->markTicketDone($ticket->id);
                    break;

                case 'no_show':
                    $result = $this->ticketService->markTicketNoShow($ticket->id);
                    break;

                case 'transfer':
                    if (!$serviceId) {
                        return response()->json([
                            'success' => false,
                            'message' => 'ID du service requis pour l\'action de transfert'
                        ], 422);
                    }
                    $result = $this->ticketService->transferTicket($ticket->id, $serviceId);
                    break;

                case 'cancel':
                    $result = $this->ticketService->cancelTicket($ticket->id);
                    break;

                default:
                    return response()->json([
                        'success' => false,
                        'message' => 'Invalid action'
                    ], 422);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $result->id,
                    'number' => $result->number,
                    'status' => $result->status->value,
                    'updated_at' => $result->updated_at->toISOString(),
                ],
                'message' => "Action '{$action}' effectuée avec succès"
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }
}