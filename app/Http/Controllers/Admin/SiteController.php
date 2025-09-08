<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Site;
use App\Models\Organization;
use App\Models\Service;
use App\Models\Counter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;

class SiteController extends Controller
{
    public function index()
    {
        $sites = Site::with(['organization', 'services', 'counters', 'devices'])
            ->withCount([
                'tickets' => function ($query) {
                    $query->whereDate('created_at', today());
                },
                'users'
            ])
            ->get();

        $organizations = Organization::orderBy('name')->get(['id', 'name']);

        return Inertia::render('admin/sites/index', [
            'sites' => $sites,
            'organizations' => $organizations
        ]);
    }

    public function show(Site $site)
    {
        $site->load([
            'organization', 
            'services.tickets' => function ($query) {
                $query->whereDate('created_at', today());
            },
            'counters',
            'devices',
            'users',
            'announcements'
        ]);

        return Inertia::render('admin/sites/show', [
            'site' => $site
        ]);
    }

    public function create()
    {
        $organizations = Organization::all();

        return Inertia::render('admin/sites/create', [
            'organizations' => $organizations
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'organization_id' => 'required|exists:organizations,id',
            'name' => 'required|string|max:255',
            'short_code' => 'nullable|string|max:10',
            'is_active' => 'boolean',
            'settings' => 'nullable|array',
        ]);

        if (!$validated['short_code']) {
            $validated['short_code'] = strtoupper(Str::limit($validated['name'], 3, ''));
        }

        $site = Site::create($validated);

        return redirect()->route('admin.sites.show', $site)
            ->with('success', 'Site créé avec succès');
    }

    public function edit(Site $site)
    {
        $organizations = Organization::all();
        $site->load('organization');

        return Inertia::render('admin/sites/edit', [
            'site' => $site,
            'organizations' => $organizations
        ]);
    }

    public function update(Request $request, Site $site)
    {
        $validated = $request->validate([
            'organization_id' => 'required|exists:organizations,id',
            'name' => 'required|string|max:255',
            'short_code' => 'nullable|string|max:10',
            'is_active' => 'boolean',
            'settings' => 'nullable|array',
        ]);

        $site->update($validated);

        return redirect()->route('admin.sites.show', $site)
            ->with('success', 'Site mis à jour avec succès');
    }

    public function destroy(Site $site)
    {
        // Vérifier s'il y a des tickets récents
        $recentTickets = $site->tickets()->where('created_at', '>=', now()->subDays(7))->count();
        
        if ($recentTickets > 0) {
            return back()->with('error', 'Impossible de supprimer un site avec des tickets récents');
        }

        $site->delete();

        return redirect()->route('admin.sites.index')
            ->with('success', 'Site supprimé avec succès');
    }

    // Gestion des services d'un site
    public function services(Site $site)
    {
        $site->load(['services' => function ($query) {
            $query->withCount(['tickets' => function ($q) {
                $q->whereDate('created_at', today());
            }]);
        }]);

        return Inertia::render('admin/sites/services', [
            'site' => $site
        ]);
    }

    public function storeService(Request $request, Site $site)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'short_code' => 'required|string|max:10',
            'color' => 'required|string|max:7',
            'description' => 'nullable|string',
            'estimated_wait_minutes' => 'nullable|integer|min:1|max:999',
            'is_active' => 'boolean',
            'settings' => 'nullable|array',
        ]);

        $validated['site_id'] = $site->id;
        Service::create($validated);

        return back()->with('success', 'Service ajouté avec succès');
    }

    // Gestion des guichets d'un site
    public function counters(Site $site)
    {
        $site->load('counters');

        return Inertia::render('admin/sites/counters', [
            'site' => $site
        ]);
    }

    public function storeCounter(Request $request, Site $site)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'number' => 'required|integer|min:1',
            'is_active' => 'boolean',
        ]);

        $validated['site_id'] = $site->id;
        Counter::create($validated);

        return back()->with('success', 'Guichet ajouté avec succès');
    }

    // Activer/désactiver un site
    public function toggleStatus(Site $site)
    {
        $site->update(['is_active' => !$site->is_active]);

        $status = $site->is_active ? 'activé' : 'désactivé';
        return back()->with('success', "Site {$status} avec succès");
    }

    // Dupliquer un site (avec ses services et guichets)
    public function duplicate(Site $site)
    {
        $newSite = $site->replicate();
        $newSite->name = $site->name . ' (Copie)';
        $newSite->short_code = $site->short_code . '2';
        $newSite->is_active = false;
        $newSite->save();

        // Dupliquer les services
        foreach ($site->services as $service) {
            $newService = $service->replicate();
            $newService->site_id = $newSite->id;
            $newService->save();
        }

        // Dupliquer les guichets
        foreach ($site->counters as $counter) {
            $newCounter = $counter->replicate();
            $newCounter->site_id = $newSite->id;
            $newCounter->save();
        }

        return redirect()->route('admin.sites.show', $newSite)
            ->with('success', 'Site dupliqué avec succès');
    }
}