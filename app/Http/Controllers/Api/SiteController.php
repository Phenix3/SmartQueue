<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Site;
use App\Models\Service;
use App\Models\Counter;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class SiteController extends Controller
{
    public function index(): JsonResponse
    {
        $sites = Site::with(['organization', 'services', 'counters'])
            ->where('is_active', true)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $sites->map(function ($site) {
                return [
                    'id' => $site->id,
                    'name' => $site->name,
                    'address' => $site->address,
                    'phone' => $site->phone,
                    'email' => $site->email,
                    'organization' => [
                        'id' => $site->organization->id,
                        'name' => $site->organization->name,
                    ],
                    'services_count' => $site->services()->where('is_active', true)->count(),
                    'counters_count' => $site->counters()->where('is_active', true)->count(),
                    'is_active' => $site->is_active,
                ];
            })
        ]);
    }

    public function show(Site $site): JsonResponse
    {
        $site->load(['organization', 'services', 'counters']);

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $site->id,
                'name' => $site->name,
                'address' => $site->address,
                'phone' => $site->phone,
                'email' => $site->email,
                'timezone' => $site->timezone,
                'organization' => [
                    'id' => $site->organization->id,
                    'name' => $site->organization->name,
                ],
                'services' => $site->services->where('is_active', true)->map(function ($service) {
                    return [
                        'id' => $service->id,
                        'name' => $service->name,
                        'short_code' => $service->short_code,
                        'color' => $service->color,
                        'description' => $service->description,
                        'estimated_wait' => $service->estimated_wait_minutes,
                        'is_active' => $service->is_active,
                    ];
                }),
                'counters' => $site->counters->where('is_active', true)->map(function ($counter) {
                    return [
                        'id' => $counter->id,
                        'name' => $counter->name,
                        'number' => $counter->number,
                        'is_active' => $counter->is_active,
                    ];
                }),
                'is_active' => $site->is_active,
            ]
        ]);
    }

    public function services(Site $site): JsonResponse
    {
        $services = $site->services()
            ->where('is_active', true)
            ->withCount([
                'tickets as pending_count' => function ($query) {
                    $query->where('status', \App\TicketStatus::PENDING);
                },
                'tickets as called_count' => function ($query) {
                    $query->where('status', \App\TicketStatus::CALLED);
                }
            ])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $services->map(function ($service) {
                return [
                    'id' => $service->id,
                    'name' => $service->name,
                    'short_code' => $service->short_code,
                    'color' => $service->color,
                    'description' => $service->description,
                    'estimated_wait' => $service->estimated_wait_minutes,
                    'pending_tickets' => $service->pending_count,
                    'called_tickets' => $service->called_count,
                    'is_active' => $service->is_active,
                ];
            })
        ]);
    }

    public function counters(Site $site): JsonResponse
    {
        $counters = $site->counters()
            ->where('is_active', true)
            ->with('currentTicket')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $counters->map(function ($counter) {
                return [
                    'id' => $counter->id,
                    'name' => $counter->name,
                    'number' => $counter->number,
                    'current_ticket' => $counter->currentTicket ? [
                        'id' => $counter->currentTicket->id,
                        'number' => $counter->currentTicket->number,
                        'service' => [
                            'name' => $counter->currentTicket->service->name,
                            'color' => $counter->currentTicket->service->color,
                        ],
                        'called_at' => $counter->currentTicket->called_at?->toISOString(),
                    ] : null,
                    'is_active' => $counter->is_active,
                ];
            })
        ]);
    }
}
