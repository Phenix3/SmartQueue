
# 0) Stack & structure

**Stack**

* Backend: **Laravel 12**, PHP 8.2+, **MySQL/Postgres**, **Redis** (cache + queues).
* Front: **Inertia + React 18**, Vite, **vite-plugin-pwa**, **Laravel Echo**.
* Temps réel: **Pusher** (simple) ou **Soketi** / Laravel WebSockets (self-host).
* Auth: **Laravel Sanctum** (SPA tokens).
* Tests: Pest (PHP) + Playwright (E2E UI).
* Observabilité: Telescope (dev), Sentry (prod).

**Arborescence**

```
app/
  Events/   Jobs/   Models/  Policies/  Services/
bootstrap/
config/
database/migrations/seeders/
resources/
  js/
    Pages/ (Inertia pages)
      Admin/ Display/ Kiosk/ Operator/
    Components/
    stores/ (Zustand or Context)
    libs/ (echo.ts, idb.ts, pwa.ts)
  views/app.blade.php
routes/web.php  routes/api.php
```

---

# 1) Modèle de données (migrations)

**Tables principales**

* `organizations` (id, name)
* `sites` (id, organization\_id, name, short\_code)
* `services` (id, site\_id, name, short\_code, strategy json, is\_active)
* `counters` (id, site\_id, name, number)
* `users` (id, name, email, password, role enum: ADMIN|AGENT|DISPLAY|KIOSK)
* `devices` (id, site\_id, type enum: KIOSK|DISPLAY, token, last\_seen\_at)
* `tickets`

  * `id`, `site_id`, `service_id`, `number` (UR-042), `seq` (int/jour),
  * `status` enum: CREATED|PENDING|CALLED|IN\_SERVICE|DONE|NO\_SHOW|CANCELLED,
  * `priority` int nullable, `channel` enum: KIOSK|WEB|WHATSAPP|API,
  * timestamps + `called_at`, `finished_at`.
* `appointments` (V2 optionnel: id, site\_id, service\_id, start\_at, end\_at, external\_ref)
* `events` (audit trail: id, user\_id/device\_id nullable, type, payload json)
* `announcements` (bandeaux écran TV)
* `push_subscriptions` (user\_id nullable, endpoint, p256dh, auth, site\_id, ticket\_id nullable)

**Contraintes**

* Index: (`site_id`, `service_id`, `status`), (`service_id`, `seq`), `status` seuls.
* Unicité `seq` par `service_id` + `date`.

**Seeder minimal**

* 1 org, 1 site, 3 services (UR, NE, RES), 2 counters, 1 admin, 2 agents.

---

# 2) Règles métier

**Numérotation**

* `Service.short_code` (2 lettres) + “-” + **compteur quotidien** 3 chiffres.
* Reset auto via **Scheduler** (00:05): mémorise `seq` par (service, date).

**Stratégies de file**

* `fifo` (par défaut).
* `weighted` (ex. RDV 80% / Sans RDV 20%) → stocké en JSON `strategy`.
* `priority_override` (ex. Urgences).
* Service `QueueStrategyService` qui renvoie `nextTicket(service_id)`.

**États**
`CREATED → PENDING → CALLED → IN_SERVICE → DONE` (+ `NO_SHOW`, `CANCELLED`).
Transitions encapsulées dans `TicketService`.

---

# 3) Événements & temps réel

**Broadcast**

* Events: `TicketCreated`, `TicketUpdated`, `QueueUpdated`, `AnnouncementUpdated`.
* Channels (privés) :

  * `site.{id}` (compteurs + annonces)
  * `service.{id}` (événements ticket)
  * `display.{siteId}` (écran TV)
* Implémentation:

```php
final class TicketUpdated implements ShouldBroadcast {
  use Dispatchable, InteractsWithSockets, SerializesModels;
  public function __construct(public Ticket $ticket) {}
  public function broadcastOn(): array {
    return [
      new PrivateChannel("service.{$this->ticket->service_id}"),
      new PrivateChannel("display.{$this->ticket->site_id}")
    ];
  }
  public function broadcastAs(): string { return 'ticket.updated'; }
  public function broadcastWith(): array {
    return $this->ticket->only(['id','number','service_id','site_id','status','called_at','finished_at']);
  }
}
```

**Client Echo (resources/js/libs/echo.ts)**

```ts
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
window.Pusher = Pusher;

export const echo = new Echo({
  broadcaster: 'pusher',
  key: import.meta.env.VITE_PUSHER_KEY,
  wsHost: import.meta.env.VITE_WS_HOST,
  wsPort: Number(import.meta.env.VITE_WS_PORT || 6001),
  wssPort: Number(import.meta.env.VITE_WSS_PORT || 443),
  forceTLS: import.meta.env.VITE_FORCE_TLS === 'true',
  enabledTransports: ['ws','wss'],
  authEndpoint: '/broadcasting/auth',
  csrfToken: (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content,
});
```

---

# 4) Routes & contrôleurs (web, Inertia)

**Middleware & auth**

* Sanctum pour SPA + `auth` pour pages privées.
* Policies: `TicketPolicy@call`, `@finish`, `@transfer` (rôle `AGENT`).

**Routes clés (web.php)**

```php
Route::middleware(['auth', 'verified'])->group(function () {
  Route::get('/kiosk/{site}', KioskController::class)->middleware('can:kiosk,site');
  Route::get('/operator/{site}', OperatorController::class);
  Route::get('/display/{site}', DisplayController::class)->withoutMiddleware('auth'); // via token device en query
  Route::get('/admin', [AdminController::class, 'index'])->middleware('can:admin');

  Route::post('/tickets', [TicketController::class,'store']);
  Route::post('/agents/call', [AgentController::class,'call']);
  Route::post('/agents/done', [AgentController::class,'done']);
  Route::post('/agents/no-show', [AgentController::class,'noShow']);
  Route::post('/agents/transfer', [AgentController::class,'transfer']);

  Route::get('/metrics/site/{site}', [MetricsController::class,'site']);
});
```

**Contrats (payloads)**

* `POST /tickets` `{ site_id, service_id, category?:string, priority?:int }` → `{ id, number, qr_url }`
* `POST /agents/call` `{ ticket_id, counter_id }` → 200 + broadcast
* `POST /agents/done` `{ ticket_id }` → 200 + broadcast
* etc.

---

# 5) Pages Inertia (React)

## `/kiosk/{site}`

* Grille de **gros boutons** (services).
* Badge “**X en attente**”.
* À la sélection → `POST /tickets` puis **impression** (voir §8) et affichage du **QR** + position.
* **Offline-first**: si pas de réseau, on queue la requête dans IndexedDB et **Background Sync** la pousse dès retour du réseau.

## `/operator/{site}`

* Onglets par **Service**.
* Tableau de tickets (PENDING/CALLED/IN\_SERVICE).
* Actions: **Call / Done / Transfer / No-show**.
* **Temps réel** via Echo abonnement `service.{id}`.
* Raccourcis clavier (A=call, D=done…).

## `/display/{site}`

* Panneau TV: 5–10 derniers **tickets appelés** + **guichet**.
* Colonne latérale: **files & attentes** par service.
* Bandeau `announcements`.
* Option TTS local (“Ticket A-012 au guichet 3”).

## `/admin`

* CRUD Sites/Services/Counters/Users/Announcements.
* Règles de priorité/stratégie.
* **Analytics**: temps d’attente moyen, charge horaire, no-shows (Recharts).

---

# 6) PWA & Offline-First

**vite-plugin-pwa**

* App Shell cache (stale-while-revalidate), routes essentielles en precache.
* **Service Worker**: Background Sync (tag `sync-tickets`), écoute `sync` pour envoyer les tickets créés offline.
* **IndexedDB** (Dexie) pour bufferiser:

  * `outbox` (requêtes `POST /tickets`),
  * `localState` (compteurs/annonces dernier état).

**Manifest**

```json
{
  "name": "SmartQueue",
  "short_name": "Queue",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#0a5",
  "background_color": "#0a5",
  "icons": [{"src":"/icons/192.png","sizes":"192x192","type":"image/png"}]
}
```

**Web Push (VAPID)**

* Consentement utilisateur au kiosque/operateur.
* `push_subscriptions` liés à un `ticket_id` quand l’usager scanne le QR.

---

# 7) Impression des tickets

**Option A (rapide)**

* Template ticket **HTML/CSS** (format 80 mm) → `window.print()` (le poste kiosque a l’imprimante par défaut).
* Bouton “Réimprimer”.

**Option B (pro)**

* **Print-agent** local (petit service Node/Electron) exposant `POST http://localhost:7777/print` qui envoie ESC/POS à l’imprimante réseau/USB.
* Laravel émet la commande après `POST /tickets` (ou la PWA appelle le print-agent directement).

**Contenu ticket**

* Logo site, **N°** (UR-042), service, date/heure, **QR** `/t/{id}`, consignes.

---

# 8) Métriques & tableaux de bord

**MetricsController**

* `GET /metrics/site/{site}?from&to` → `{ avgWait, avgHandle, ticketsByService[], hourlyLoad[], noShowRate }`.
* Calcul en base + **cache Redis** (1–5 min).
* Export CSV.

**Admin UI**

* KPI cards + 2 graphes (charge horaire, temps d’attente), filtres (service, plage dates).

---

# 9) Sécurité & conformité

* **RBAC**: Gates/Policies (ADMIN, AGENT, DISPLAY, KIOSK).
* **Device tokens** pour `/display` et `/kiosk` (lecture/écriture limitée).
* **Aucune donnée nominative** sur les écrans publics; ticket public = N°, service, guichet.
* **Throttle** sur endpoints critiques; CORS restreint si besoin.
* **Purge** CRON (Scheduler) des tickets & events à J+30 configurable.
* **Audit**: chaque mutation crée une ligne `events`.

---

# 10) Qualité & tests

**Backend (Pest)**

* Tests unitaires `TicketService` (transitions état, numérotation).
* Tests d’intégration REST (création, appel, done).
* Test Broadcast (événement reçu sur fake driver).

**Frontend (Playwright)**

* Scénario Kiosk: création ticket offline → sync online.
* Scénario Operator: call/done et mise à jour temps réel de `/display`.

**CI**

* GitHub Actions: `phpstan, pint, pest, build, playwright`.

---

# 11) Déploiement

**Choix simple**

* App PHP sur **Laravel Forge/Vapor** ou Docker sur **Render/Fly.io**.
* **Soketi** (Docker) pour WebSockets, ou **Pusher** (SaaS).
* **Redis** managé, **DB** managée (RDS/Neon/PlanetScale MySQL).
* SSL partout; variables d’env (`PUSHER_*`, `VAPID_*`, `SANCTUM_STATEFUL_DOMAINS`).

**Montée en charge**

* Démarrer avec Pusher; passer à **Soketi** si coûts WS.
* Activer **Octane** si forte charge (Swoole/RoadRunner).
* Horizontale: App stateless + cache/queue managés.

---

# 12) Roadmap (réaliste)

**S1 – Base**

* Migrations, seed, modèles, Policies, TicketService, numérotation, endpoints CRUD.
* Inertia setup (layout, auth Sanctum). Pages `/operator`, `/display` statiques.

**S2 – Temps réel**

* Broadcasting + Echo, canaux par service/site, UI temps réel `/operator` & `/display`.
* Compteurs d’attente + `QueueUpdated`.

**S3 – PWA & Offline**

* Manifest, SW, cache app-shell, IndexedDB + Background Sync.
* `/kiosk` opérationnelle (création tickets offline/online).

**S4 – Impression & Analytics**

* Template ticket + impression (A) et/ou print-agent (B).
* Metrics + dashboard admin.

**S5 – Notifications & durcissement**

* Web Push (VAPID) + SMS/WhatsApp intégrables.
* Sécurité (rate-limit, policies fines), purge CRON, Sentry, CI/CD complet.

---

# 13) Snippets utiles

**Policy (extrait)**

```php
class TicketPolicy {
  public function call(User $user)   { return in_array($user->role, ['AGENT','ADMIN']); }
  public function finish(User $user) { return in_array($user->role, ['AGENT','ADMIN']); }
}
```

**Service `nextTicket` (idée)**

```php
public function nextTicket(int $serviceId): ?Ticket {
  $service = Service::findOrFail($serviceId);
  // pondération
  if (($service->strategy['mode'] ?? 'fifo') === 'weighted') {
    // exemple simple: 80/20 RDV vs Sans-RDV
    $pickRdv = random_int(1,10) <= 8;
    $query = Ticket::where('service_id',$serviceId)->where('status','PENDING');
    if ($pickRdv) $query->where('priority','>=',100);
    return $query->orderByDesc('priority')->orderBy('created_at')->first();
  }
  return Ticket::where('service_id',$serviceId)->where('status','PENDING')->orderBy('created_at')->first();
}
```

**Echo côté Operator**

```ts
useEffect(() => {
  const ch = echo.private(`service.${serviceId}`);
  ch.listen('.ticket.updated', ({ id, status }) => refreshList());
  return () => { echo.leave(`private-service.${serviceId}`) };
}, [serviceId]);
```

---

## Livrables finaux attendus

* Repo complet **Laravel + Inertia React**.
* Migrations/Seeders OK (`php artisan migrate:fresh --seed`).
* Pages `/kiosk`, `/operator`, `/display`, `/admin` fonctionnelles.
* Temps réel opérationnel (Pusher/Soketi).
* PWA offline-first + impression ticket.
* Dashboard analytics + export CSV.
* CI (lint/tests/build) + guide **DEPLOY.md**.
