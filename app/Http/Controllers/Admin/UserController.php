<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Site;
use App\UserRole;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index()
    {
        $users = User::with(['site'])
            ->get()
            ->map(function ($user) {
                $user->role_label = $this->getRoleLabel($user->role);
                $user->last_activity_human = $user->last_activity_at 
                    ? $user->last_activity_at->diffForHumans()
                    : 'Jamais';
                return $user;
            });

        $sites = Site::where('is_active', true)->get(['id', 'name']);

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'sites' => $sites,
            'roles' => $this->getRoles()
        ]);
    }

    public function show(User $user)
    {
        $user->load('site');
        $user->role_label = $this->getRoleLabel($user->role);
        $user->last_activity_human = $user->last_activity_at 
            ? $user->last_activity_at->diffForHumans()
            : 'Jamais';

        // Statistiques de l'utilisateur (si c'est un opérateur)
        $userStats = [];
        if ($user->role === UserRole::OPERATOR) {
            $userStats = [
                'tickets_processed_today' => $user->processedTickets()
                    ->whereDate('updated_at', today())
                    ->count(),
                'tickets_processed_total' => $user->processedTickets()->count(),
                'average_processing_time' => $user->processedTickets()
                    ->whereNotNull('called_at')
                    ->whereNotNull('completed_at')
                    ->selectRaw('AVG(TIMESTAMPDIFF(MINUTE, called_at, completed_at)) as avg_time')
                    ->value('avg_time') ?? 0,
            ];
        }

        return Inertia::render('admin/users/show', [
            'user' => $user,
            'userStats' => $userStats
        ]);
    }

    public function create()
    {
        $sites = Site::where('is_active', true)->get(['id', 'name']);

        return Inertia::render('admin/users/create', [
            'sites' => $sites,
            'roles' => $this->getRoles()
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'site_id' => 'required|exists:sites,id',
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'role' => ['required', Rule::in(array_column(UserRole::cases(), 'value'))],
            'counter_id' => 'nullable|exists:counters,id',
            'is_active' => 'boolean',
        ]);

        $validated['password'] = Hash::make($validated['password']);

        $user = User::create($validated);

        return redirect()->route('admin.users.show', $user)
            ->with('success', 'Utilisateur créé avec succès');
    }

    public function edit(User $user)
    {
        $sites = Site::where('is_active', true)->get(['id', 'name']);
        $user->load('site');

        return Inertia::render('admin/users/edit', [
            'user' => $user,
            'sites' => $sites,
            'roles' => $this->getRoles()
        ]);
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'site_id' => 'required|exists:sites,id',
            'name' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => 'nullable|string|min:8|confirmed',
            'role' => ['required', Rule::in(array_column(UserRole::cases(), 'value'))],
            'counter_id' => 'nullable|exists:counters,id',
            'is_active' => 'boolean',
        ]);

        if (!empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $user->update($validated);

        return redirect()->route('admin.users.show', $user)
            ->with('success', 'Utilisateur mis à jour avec succès');
    }

    public function destroy(User $user)
    {
        // Vérifier si l'utilisateur a des tickets en cours
        if ($user->role === UserRole::OPERATOR) {
            $activeTickets = $user->processedTickets()
                ->whereIn('status', ['pending', 'called', 'in_service'])
                ->count();
            
            if ($activeTickets > 0) {
                return back()->with('error', 'Impossible de supprimer un opérateur avec des tickets en cours');
            }
        }

        $user->delete();

        return redirect()->route('admin.users.index')
            ->with('success', 'Utilisateur supprimé avec succès');
    }

    public function toggleStatus(User $user)
    {
        $user->update(['is_active' => !$user->is_active]);

        $status = $user->is_active ? 'activé' : 'désactivé';
        return back()->with('success', "Utilisateur {$status} avec succès");
    }

    public function resetPassword(Request $request, User $user)
    {
        $validated = $request->validate([
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user->update([
            'password' => Hash::make($validated['password'])
        ]);

        return back()->with('success', 'Mot de passe réinitialisé avec succès');
    }

    public function updateActivity(User $user)
    {
        // Mettre à jour la dernière activité (appelé par les interfaces)
        $user->update(['last_activity_at' => now()]);

        return response()->json(['success' => true]);
    }

    public function sessions(User $user)
    {
        // Voir les sessions actives d'un utilisateur
        $user->load('site');
        
        // Sessions simulées (en production, vous pourriez utiliser une table sessions)
        $sessions = [
            [
                'id' => 'session_1',
                'ip_address' => '192.168.1.100',
                'user_agent' => 'Mozilla/5.0 (Tablet; Android 12)',
                'device_type' => 'Tablet',
                'last_activity' => now()->subMinutes(5),
                'is_current' => true
            ]
        ];

        return Inertia::render('admin/users/sessions', [
            'user' => $user,
            'sessions' => $sessions
        ]);
    }

    private function getRoles(): array
    {
        return [
            ['value' => UserRole::ADMIN->value, 'label' => 'Administrateur'],
            ['value' => UserRole::MANAGER->value, 'label' => 'Gestionnaire'],
            ['value' => UserRole::OPERATOR->value, 'label' => 'Opérateur'],
            ['value' => UserRole::AGENT->value, 'label' => 'Agent'],
            ['value' => UserRole::DISPLAY->value, 'label' => 'Affichage'],
            ['value' => UserRole::KIOSK->value, 'label' => 'Borne'],
        ];
    }

    private function getRoleLabel(UserRole $role): string
    {
        return match($role) {
            UserRole::ADMIN => 'Administrateur',
            UserRole::MANAGER => 'Gestionnaire',
            UserRole::OPERATOR => 'Opérateur',
            UserRole::AGENT => 'Agent',
            UserRole::DISPLAY => 'Affichage',
            UserRole::KIOSK => 'Borne',
        };
    }
}
