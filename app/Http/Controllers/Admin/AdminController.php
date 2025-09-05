<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\Site;
use App\Models\Service;
use App\Models\Counter;
use App\Models\User;
use App\Models\Device;
use App\Models\Ticket;
use App\TicketStatus;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function index()
    {
        // Statistiques globales
        $stats = [
            'organizations' => Organization::count(),
            'sites' => Site::count(),
            'active_sites' => Site::where('is_active', true)->count(),
            'services' => Service::count(),
            'active_services' => Service::where('is_active', true)->count(),
            'counters' => Counter::count(),
            'users' => User::count(),
            'devices' => Device::count(),
            'tickets_today' => Ticket::whereDate('created_at', today())->count(),
            'tickets_pending' => Ticket::where('status', TicketStatus::PENDING)->count(),
            'tickets_completed_today' => Ticket::where('status', TicketStatus::DONE)
                ->whereDate('created_at', today())
                ->count(),
        ];

        // Statistiques par site aujourd'hui
        $siteStats = Site::with(['organization', 'services', 'counters'])
            ->where('is_active', true)
            ->get()
            ->map(function ($site) {
                $site->tickets_today = Ticket::where('site_id', $site->id)
                    ->whereDate('created_at', today())
                    ->count();
                
                $site->tickets_pending = Ticket::where('site_id', $site->id)
                    ->where('status', TicketStatus::PENDING)
                    ->count();
                
                $site->average_wait_time = Ticket::where('site_id', $site->id)
                    ->whereDate('created_at', today())
                    ->whereNotNull('called_at')
                    ->selectRaw('AVG(TIMESTAMPDIFF(MINUTE, created_at, called_at)) as avg_wait')
                    ->value('avg_wait') ?? 0;

                return $site;
            });

        // Activité récente
        $recentTickets = Ticket::with(['service', 'site', 'counter'])
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
            'siteStats' => $siteStats,
            'recentTickets' => $recentTickets,
        ]);
    }

    public function sites()
    {
        $sites = Site::with(['organization', 'services', 'counters', 'users'])
            ->withCount(['tickets' => function ($query) {
                $query->whereDate('created_at', today());
            }])
            ->get();

        return Inertia::render('admin/sites/index', [
            'sites' => $sites
        ]);
    }

    public function services()
    {
        $services = Service::with(['site'])
            ->withCount(['tickets' => function ($query) {
                $query->whereDate('created_at', today());
            }])
            ->get();

        return Inertia::render('admin/services/index', [
            'services' => $services
        ]);
    }

    public function counters()
    {
        $counters = Counter::with(['site'])
            ->get()
            ->map(function ($counter) {
                $counter->current_ticket = Ticket::where('counter_id', $counter->id)
                    ->where('status', TicketStatus::IN_SERVICE)
                    ->first();
                return $counter;
            });

        return Inertia::render('admin/counters/index', [
            'counters' => $counters
        ]);
    }

    public function users()
    {
        $users = User::with(['site'])
            ->get();

        return Inertia::render('admin/users/index', [
            'users' => $users
        ]);
    }

    public function devices()
    {
        $devices = Device::with(['site'])
            ->get()
            ->map(function ($device) {
                $device->last_seen_human = $device->last_seen_at 
                    ? $device->last_seen_at->diffForHumans()
                    : 'Jamais';
                return $device;
            });

        return Inertia::render('admin/devices/index', [
            'devices' => $devices
        ]);
    }

    public function analytics()
    {
        // Données pour les graphiques
        $dailyStats = Ticket::selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $serviceStats = Service::with(['tickets' => function ($query) {
                $query->whereDate('created_at', today());
            }])
            ->get()
            ->map(function ($service) {
                return [
                    'name' => $service->name,
                    'tickets_today' => $service->tickets->count(),
                    'avg_wait_time' => $service->tickets
                        ->where('called_at')
                        ->avg(function ($ticket) {
                            return $ticket->created_at->diffInMinutes($ticket->called_at);
                        }) ?? 0,
                ];
            });

        $hourlyStats = Ticket::selectRaw('HOUR(created_at) as hour, COUNT(*) as count')
            ->whereDate('created_at', today())
            ->groupBy('hour')
            ->orderBy('hour')
            ->get();

        return Inertia::render('admin/analytics', [
            'dailyStats' => $dailyStats,
            'serviceStats' => $serviceStats,
            'hourlyStats' => $hourlyStats,
        ]);
    }
}