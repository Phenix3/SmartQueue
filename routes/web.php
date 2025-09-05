<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Models\Site;
use App\TicketStatus;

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
        ->findOrFail($siteId);
    
    return Inertia::render('display/index', [
        'site' => $site
    ]);
})->name('display.index');

// Route pour afficher le ticket via QR code
Route::get('/ticket/{ticket}', function (\App\Models\Ticket $ticket) {
    return Inertia::render('ticket/show', [
        'ticket' => $ticket->load(['service', 'site'])
    ]);
})->name('ticket.show');

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
