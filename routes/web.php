<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Models\Site;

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
    $site = Site::with(['services', 'counters'])
        ->findOrFail($siteId);
    
    // Ajouter le compteur d'attente pour chaque service
    $site->services->each(function ($service) {
        $service->waiting_count = rand(1, 15); // Mock data
    });
    
    return Inertia::render('kiosk/index', [
        'site' => $site
    ]);
})->name('kiosk.index');

Route::get('/operator/{site?}', function ($siteId = 1) {
    $site = Site::with(['services', 'counters'])
        ->findOrFail($siteId);
    
    // Ajouter les données pour chaque service
    $site->services->each(function ($service) {
        $service->waiting_count = rand(1, 15); // Mock data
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

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
