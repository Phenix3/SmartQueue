<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\QueueController;
use App\Http\Controllers\Api\SiteController;

// Public routes (for kiosk ticket creation)
Route::post('/tickets', [TicketController::class, 'store']);
Route::get('/sites/{site}/services', [SiteController::class, 'services']);

// Public display routes (for TV screens)
Route::get('/sites/{site}/queue/display', [QueueController::class, 'getDisplayData']);

// Temporary public routes for operator interface (should be protected in production)
Route::post('/tickets/{ticket}/actions', [TicketController::class, 'performAction']);
Route::post('/queue/call-next', [QueueController::class, 'callNext']);

// Protected routes (require authentication)
Route::middleware(['auth:sanctum'])->group(function () {
    
    // Sites
    Route::get('/sites', [SiteController::class, 'index']);
    Route::get('/sites/{site}', [SiteController::class, 'show']);
    Route::get('/sites/{site}/counters', [SiteController::class, 'counters']);
    
    // Tickets (authenticated operations)
    Route::get('/tickets/{ticket}', [TicketController::class, 'show']);
    Route::post('/tickets/{ticket}/actions', [TicketController::class, 'performAction']);
    Route::patch('/tickets/{ticket}/call', [TicketController::class, 'call']);
    Route::patch('/tickets/{ticket}/done', [TicketController::class, 'done']);
    Route::patch('/tickets/{ticket}/no-show', [TicketController::class, 'noShow']);
    Route::patch('/tickets/{ticket}/transfer', [TicketController::class, 'transfer']);
    Route::patch('/tickets/{ticket}/cancel', [TicketController::class, 'cancel']);
    Route::get('/tickets/{ticket}/stats', [TicketController::class, 'stats']);
    
    // Queue Management (authenticated)
    Route::post('/queue/call-next', [QueueController::class, 'callNext']);
    Route::get('/sites/{site}/queue/status', [QueueController::class, 'getSiteStatus']);
    Route::get('/services/{serviceId}/next-ticket', [QueueController::class, 'getNextTicket']);
    Route::get('/services/{serviceId}/metrics', [QueueController::class, 'getServiceMetrics']);
    
});

// Authentication routes
Route::post('/auth/login', function (Request $request) {
    $credentials = $request->validate([
        'email' => 'required|email',
        'password' => 'required'
    ]);

    if (!auth()->attempt($credentials)) {
        return response()->json([
            'success' => false,
            'message' => 'Invalid credentials'
        ], 401);
    }

    $user = auth()->user();
    $token = $user->createToken('auth-token')->plainTextToken;

    return response()->json([
        'success' => true,
        'data' => [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'site_id' => $user->site_id,
            ],
            'token' => $token
        ]
    ]);
});

Route::middleware(['auth:sanctum'])->post('/auth/logout', function (Request $request) {
    $request->user()->currentAccessToken()->delete();
    
    return response()->json([
        'success' => true,
        'message' => 'Logged out successfully'
    ]);
});