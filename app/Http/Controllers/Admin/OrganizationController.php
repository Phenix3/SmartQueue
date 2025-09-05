<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\Site;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrganizationController extends Controller
{
    public function index()
    {
        $organizations = Organization::withCount([
            'sites',
            'sites as active_sites_count' => function ($query) {
                $query->where('is_active', true);
            }
        ])
        ->with(['sites' => function ($query) {
            $query->select('id', 'organization_id', 'name', 'is_active');
        }])
        ->get();

        return Inertia::render('admin/organizations/index', [
            'organizations' => $organizations
        ]);
    }

    public function show(Organization $organization)
    {
        $organization->load([
            'sites.services',
            'sites.counters',
            'sites.devices',
            'sites.users'
        ]);

        // Statistiques de l'organisation
        $stats = [
            'total_sites' => $organization->sites->count(),
            'active_sites' => $organization->sites->where('is_active', true)->count(),
            'total_services' => $organization->sites->flatMap->services->count(),
            'total_counters' => $organization->sites->flatMap->counters->count(),
            'total_devices' => $organization->sites->flatMap->devices->count(),
            'total_users' => $organization->sites->flatMap->users->count(),
        ];

        return Inertia::render('admin/organizations/show', [
            'organization' => $organization,
            'stats' => $stats
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/organizations/create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'contact_email' => 'nullable|email|max:255',
            'contact_phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'settings' => 'nullable|array',
        ]);

        $organization = Organization::create($validated);

        return redirect()->route('admin.organizations.show', $organization)
            ->with('success', 'Organisation créée avec succès');
    }

    public function edit(Organization $organization)
    {
        return Inertia::render('admin/organizations/edit', [
            'organization' => $organization
        ]);
    }

    public function update(Request $request, Organization $organization)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'contact_email' => 'nullable|email|max:255',
            'contact_phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'settings' => 'nullable|array',
        ]);

        $organization->update($validated);

        return redirect()->route('admin.organizations.show', $organization)
            ->with('success', 'Organisation mise à jour avec succès');
    }

    public function destroy(Organization $organization)
    {
        // Vérifier s'il y a des sites actifs
        $activeSites = $organization->sites()->where('is_active', true)->count();
        
        if ($activeSites > 0) {
            return back()->with('error', 'Impossible de supprimer une organisation avec des sites actifs');
        }

        $organization->delete();

        return redirect()->route('admin.organizations.index')
            ->with('success', 'Organisation supprimée avec succès');
    }

    public function settings(Organization $organization)
    {
        return Inertia::render('admin/organizations/settings', [
            'organization' => $organization
        ]);
    }

    public function updateSettings(Request $request, Organization $organization)
    {
        $validated = $request->validate([
            'settings' => 'nullable|array',
            'settings.branding' => 'nullable|array',
            'settings.branding.logo_url' => 'nullable|url',
            'settings.branding.primary_color' => 'nullable|string|max:7',
            'settings.branding.secondary_color' => 'nullable|string|max:7',
            'settings.notifications' => 'nullable|array',
            'settings.notifications.email_enabled' => 'boolean',
            'settings.notifications.sms_enabled' => 'boolean',
            'settings.queue' => 'nullable|array',
            'settings.queue.default_strategy' => 'nullable|in:fifo,priority,weighted',
            'settings.queue.max_wait_time_minutes' => 'nullable|integer|min:5|max:480',
            'settings.general' => 'nullable|array',
            'settings.general.timezone' => 'nullable|string|max:50',
            'settings.general.language' => 'nullable|string|max:5',
        ]);

        $currentSettings = $organization->settings ?? [];
        $organization->update([
            'settings' => array_merge_recursive($currentSettings, $validated['settings'] ?? [])
        ]);

        return back()->with('success', 'Paramètres mis à jour avec succès');
    }
}
