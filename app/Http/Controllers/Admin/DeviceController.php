<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Device;
use App\Models\Site;
use App\DeviceType;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;

class DeviceController extends Controller
{
    public function index()
    {
        $devices = Device::with(['site'])
            ->get()
            ->map(function ($device) {
                $device->last_seen_human = $device->last_seen_at 
                    ? $device->last_seen_at->diffForHumans()
                    : 'Jamais';
                
                $device->status_color = $this->getStatusColor($device);
                return $device;
            });

        $sites = Site::where('is_active', true)->get(['id', 'name']);

        return Inertia::render('admin/devices/index', [
            'devices' => $devices,
            'sites' => $sites,
            'deviceTypes' => $this->getDeviceTypes()
        ]);
    }

    public function show(Device $device)
    {
        $device->load('site');
        $device->last_seen_human = $device->last_seen_at 
            ? $device->last_seen_at->diffForHumans()
            : 'Jamais';

        // Historique de connexion (simulé pour l'exemple)
        $connectionHistory = [
            [
                'connected_at' => now()->subHours(2),
                'disconnected_at' => now()->subHours(1),
                'duration' => 60,
                'ip_address' => '192.168.1.100'
            ],
            [
                'connected_at' => now()->subDays(1),
                'disconnected_at' => now()->subDays(1)->addHours(8),
                'duration' => 480,
                'ip_address' => '192.168.1.100'
            ]
        ];

        return Inertia::render('admin/devices/show', [
            'device' => $device,
            'connectionHistory' => $connectionHistory
        ]);
    }

    public function create()
    {
        $sites = Site::where('is_active', true)->get(['id', 'name']);

        return Inertia::render('admin/devices/create', [
            'sites' => $sites,
            'deviceTypes' => $this->getDeviceTypes()
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'site_id' => 'required|exists:sites,id',
            'name' => 'required|string|max:255',
            'type' => 'required|in:KIOSK,DISPLAY,OPERATOR_TERMINAL',
            'identifier' => 'nullable|string|max:255|unique:devices',
            'location' => 'nullable|string|max:255',
            'settings' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        if (!$validated['identifier']) {
            $validated['identifier'] = 'DEV-' . strtoupper(Str::random(8));
        }

        $device = Device::create($validated);

        return redirect()->route('admin.devices.show', $device)
            ->with('success', 'Appareil créé avec succès');
    }

    public function edit(Device $device)
    {
        $sites = Site::where('is_active', true)->get(['id', 'name']);
        $device->load('site');

        return Inertia::render('admin/devices/edit', [
            'device' => $device,
            'sites' => $sites,
            'deviceTypes' => $this->getDeviceTypes()
        ]);
    }

    public function update(Request $request, Device $device)
    {
        $validated = $request->validate([
            'site_id' => 'required|exists:sites,id',
            'name' => 'required|string|max:255',
            'type' => 'required|in:KIOSK,DISPLAY,OPERATOR_TERMINAL',
            'identifier' => 'nullable|string|max:255|unique:devices,identifier,' . $device->id,
            'location' => 'nullable|string|max:255',
            'settings' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        $device->update($validated);

        return redirect()->route('admin.devices.show', $device)
            ->with('success', 'Appareil mis à jour avec succès');
    }

    public function destroy(Device $device)
    {
        $device->delete();

        return redirect()->route('admin.devices.index')
            ->with('success', 'Appareil supprimé avec succès');
    }

    public function toggleStatus(Device $device)
    {
        $device->update(['is_active' => !$device->is_active]);

        $status = $device->is_active ? 'activé' : 'désactivé';
        return back()->with('success', "Appareil {$status} avec succès");
    }

    public function generateQr(Device $device)
    {
        // Générer un QR code pour l'appareil (URL de connexion directe)
        $url = url("/device/{$device->identifier}");
        
        return response()->json([
            'url' => $url,
            'qr_data' => $url
        ]);
    }

    public function heartbeat(Request $request, Device $device)
    {
        // Endpoint pour les appareils pour signaler qu'ils sont en ligne
        $validated = $request->validate([
            'ip_address' => 'nullable|ip',
            'user_agent' => 'nullable|string|max:500',
            'screen_resolution' => 'nullable|string|max:50',
        ]);

        $device->update([
            'last_seen_at' => now(),
            'ip_address' => $validated['ip_address'] ?? $request->ip(),
            'settings' => array_merge($device->settings ?? [], [
                'user_agent' => $validated['user_agent'] ?? null,
                'screen_resolution' => $validated['screen_resolution'] ?? null,
                'last_heartbeat' => now()->toISOString()
            ])
        ]);

        return response()->json(['success' => true]);
    }

    public function restart(Device $device)
    {
        // Envoyer une commande de redémarrage (via WebSocket en production)
        $device->update([
            'settings' => array_merge($device->settings ?? [], [
                'restart_requested' => true,
                'restart_requested_at' => now()->toISOString()
            ])
        ]);

        return back()->with('success', 'Commande de redémarrage envoyée');
    }

    public function configure(Request $request, Device $device)
    {
        // Configuration à distance de l'appareil
        $validated = $request->validate([
            'display_settings' => 'nullable|array',
            'refresh_interval' => 'nullable|integer|min:5|max:300',
            'volume' => 'nullable|integer|min:0|max:100',
            'brightness' => 'nullable|integer|min:10|max:100',
        ]);

        $currentSettings = $device->settings ?? [];
        $device->update([
            'settings' => array_merge($currentSettings, $validated)
        ]);

        return back()->with('success', 'Configuration mise à jour avec succès');
    }

    private function getDeviceTypes(): array
    {
        return [
            ['value' => DeviceType::KIOSK->value, 'label' => 'Borne Interactive (Kiosk)'],
            ['value' => DeviceType::DISPLAY->value, 'label' => 'Écran d\'Affichage'],
            ['value' => DeviceType::OPERATOR_TERMINAL->value, 'label' => 'Terminal Opérateur'],
        ];
    }

    private function getStatusColor(Device $device): string
    {
        if (!$device->is_active) {
            return 'gray';
        }

        if (!$device->last_seen_at) {
            return 'gray';
        }

        $minutesSinceLastSeen = $device->last_seen_at->diffInMinutes(now());

        if ($minutesSinceLastSeen <= 5) {
            return 'green';
        } elseif ($minutesSinceLastSeen <= 30) {
            return 'yellow';
        } else {
            return 'red';
        }
    }
}