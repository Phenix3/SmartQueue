<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Models\Site;
use App\TicketStatus;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\OrganizationController;
use App\Http\Controllers\Admin\SiteController;
use App\Http\Controllers\Admin\DeviceController;
use App\Http\Controllers\Admin\UserController;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

// Routes SmartQueue (temporaires pour démonstration)
Route::get('/kiosk/{site?}', function ($siteId = 1) {
    $site = Site::with(['services.tickets', 'counters'])
        ->where('is_active', true)
        ->findOrFail($siteId);
    
    // Ajouter le compteur d'attente réel pour chaque service
    $site->services->each(function ($service) {
        $service->waiting_count = $service->tickets()
            ->where('status', TicketStatus::PENDING)
            ->count();
        $service->estimated_wait_minutes = app(\App\Services\TicketService::class)
            ->getEstimatedWaitTime($service->id);
    });
    
    return Inertia::render('kiosk/index', [
        'site' => $site
    ]);
})->name('kiosk.index');

Route::get('/operator/{site?}', function ($siteId = 1) {
    $site = Site::with(['services.tickets' => function ($query) {
        $query->whereDate('created_at', today())
              ->orderBy('created_at', 'asc');
    }, 'counters'])
        ->where('is_active', true)
        ->findOrFail($siteId);
    
    // Ajouter les statistiques pour chaque service
    $site->services->each(function ($service) {
        $service->waiting_count = $service->tickets()
            ->where('status', TicketStatus::PENDING)
            ->whereDate('created_at', today())
            ->count();
        $service->called_count = $service->tickets()
            ->where('status', TicketStatus::CALLED)
            ->whereDate('created_at', today())
            ->count();
        $service->completed_count = $service->tickets()
            ->where('status', TicketStatus::DONE)
            ->whereDate('created_at', today())
            ->count();
    });
    
    return Inertia::render('operator/index', [
        'site' => $site
    ]);
})->name('operator.index');

Route::get('/display/{site?}', function ($siteId = 1) {
    $site = Site::with(['services', 'counters', 'announcements'])
        ->where('is_active', true)
        ->findOrFail($siteId);
    
    // Récupérer les tickets appelés récemment (dernières 2 heures)
    $recentCalledTickets = \App\Models\Ticket::with(['service', 'counter'])
        ->where('site_id', $siteId)
        ->whereIn('status', [TicketStatus::CALLED, TicketStatus::IN_SERVICE])
        ->where('called_at', '>=', now()->subHours(2))
        ->orderBy('called_at', 'desc')
        ->limit(10)
        ->get();
    
    // Statistiques par service pour aujourd'hui
    $site->services->each(function ($service) {
        $service->waiting_count = $service->tickets()
            ->where('status', TicketStatus::PENDING)
            ->whereDate('created_at', today())
            ->count();
        $service->served_count = $service->tickets()
            ->where('status', TicketStatus::DONE)
            ->whereDate('created_at', today())
            ->count();
        $service->average_wait_time = $service->tickets()
            ->whereDate('created_at', today())
            ->whereNotNull('called_at')
            ->selectRaw('AVG(TIMESTAMPDIFF(MINUTE, created_at, called_at)) as avg_wait')
            ->value('avg_wait') ?? 0;
    });
    
    return Inertia::render('display/index', [
        'site' => $site,
        'recentTickets' => $recentCalledTickets,
        'currentDateTime' => now()->toISOString(),
    ]);
})->name('display.index');

// Route pour afficher le ticket via QR code
Route::get('/ticket/{ticket}', function (\App\Models\Ticket $ticket) {
    return Inertia::render('ticket/show', [
        'ticket' => $ticket->load(['service', 'site'])
    ]);
})->name('ticket.show');

// Route pour la page hors ligne (PWA)
Route::get('/offline', function () {
    return Inertia::render('offline');
})->name('offline');

// Routes d'administration
Route::middleware(['auth'])->prefix('admin')->name('admin.')->group(function () {
    // Dashboard principal
    Route::get('/', [AdminController::class, 'index'])->name('dashboard');
    
    // Gestion des organisations
    Route::resource('organizations', OrganizationController::class);
    Route::get('organizations/{organization}/settings', [OrganizationController::class, 'settings'])->name('organizations.settings');
    Route::put('organizations/{organization}/settings', [OrganizationController::class, 'updateSettings'])->name('organizations.settings.update');
    
    // Gestion des sites
    Route::resource('sites', SiteController::class);
    Route::put('sites/{site}/toggle-status', [SiteController::class, 'toggleStatus'])->name('sites.toggle-status');
    Route::post('sites/{site}/duplicate', [SiteController::class, 'duplicate'])->name('sites.duplicate');
    Route::get('sites/{site}/services', [SiteController::class, 'services'])->name('sites.services');
    Route::post('sites/{site}/services', [SiteController::class, 'storeService'])->name('sites.services.store');
    Route::get('sites/{site}/counters', [SiteController::class, 'counters'])->name('sites.counters');
    Route::post('sites/{site}/counters', [SiteController::class, 'storeCounter'])->name('sites.counters.store');
    
    // Gestion des appareils
    Route::resource('devices', DeviceController::class);
    Route::put('devices/{device}/toggle-status', [DeviceController::class, 'toggleStatus'])->name('devices.toggle-status');
    Route::get('devices/{device}/qr', [DeviceController::class, 'generateQr'])->name('devices.qr');
    Route::post('devices/{device}/restart', [DeviceController::class, 'restart'])->name('devices.restart');
    Route::put('devices/{device}/configure', [DeviceController::class, 'configure'])->name('devices.configure');
    Route::post('devices/{device}/heartbeat', [DeviceController::class, 'heartbeat'])->name('devices.heartbeat');
    
    // Gestion des utilisateurs
    Route::resource('users', UserController::class);
    Route::put('users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('users.toggle-status');
    Route::put('users/{user}/reset-password', [UserController::class, 'resetPassword'])->name('users.reset-password');
    Route::post('users/{user}/activity', [UserController::class, 'updateActivity'])->name('users.activity');
    Route::get('users/{user}/sessions', [UserController::class, 'sessions'])->name('users.sessions');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
