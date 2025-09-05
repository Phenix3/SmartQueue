# Plan technique - Système de gestion de file d'attente PWA

## 🎯 Vue d'ensemble du projet

**Objectif :** Créer un système de gestion de file d'attente en temps réel avec :
- **Bornes tactiles** (tablettes) pour la prise de tickets
- **Écrans d'affichage TV** pour suivre la progression
- **Interface opérateur** pour gérer les files
- **Dashboard admin** pour la configuration et analytics

**Inspiré par :** Systèmes Bioliance et Hôpital Tenon AP-HP

## 🏗️ Architecture technique

### Stack technologique
```
Backend:    Laravel 12 + PHP 8.3 + MySQL + Redis
Frontend:   Inertia v2 + React 19 + TypeScript
Temps réel: Laravel Echo + Pusher/Soketi
PWA:        Vite PWA Plugin + Service Workers
Auth:       Laravel Sanctum (SPA tokens)
Tests:      Pest (PHP) + Playwright (E2E)
```

### Structure des dossiers
```
app/
├── Events/           # TicketCreated, QueueUpdated, etc.
├── Jobs/            # BackgroundTasks, Notifications
├── Models/          # Ticket, Service, Site, etc.
├── Policies/        # TicketPolicy, UserPolicy
├── Services/        # TicketService, QueueService
└── Http/Controllers/

resources/js/
├── Pages/
│   ├── Kiosk/       # Interface borne tactile
│   ├── Operator/    # Interface agent
│   ├── Display/     # Écran TV
│   └── Admin/       # Dashboard admin
├── Components/      # Composants réutilisables
├── stores/          # État global (Zustand)
└── libs/            # Echo, IndexedDB, PWA utils
```

## 📊 Modèles de données

### Tables principales
```sql
-- Organisations et sites
organizations (id, name, created_at, updated_at)
sites (id, organization_id, name, short_code, settings json)

-- Services et guichets  
services (id, site_id, name, short_code, strategy json, is_active, color)
counters (id, site_id, name, number, is_active)

-- Utilisateurs et devices
users (id, name, email, role enum, site_id, created_at, updated_at)
devices (id, site_id, type enum, token, last_seen_at, settings json)

-- Tickets (cœur du système)
tickets (
  id, site_id, service_id, number varchar(10), seq int,
  status enum, priority int, channel enum,
  counter_id, called_at, finished_at, created_at, updated_at
)

-- Audit et configuration
events (id, user_id, device_id, type, payload json, created_at)
announcements (id, site_id, message, is_active, created_at, updated_at)
push_subscriptions (id, user_id, endpoint, p256dh, auth, site_id, ticket_id)
```

### Relations clés
- `Organization` → `Site` (1:N)
- `Site` → `Service`, `Counter`, `User` (1:N)  
- `Service` → `Ticket` (1:N)
- `Counter` → `Ticket` (1:N via called tickets)

### Règles métier
- **Numérotation :** `{SERVICE_CODE}-{SEQ}` (ex: UR-042)
- **Réinitialisation :** Compteur `seq` remis à zéro chaque jour à 00:05
- **États :** `CREATED → PENDING → CALLED → IN_SERVICE → DONE`
- **Stratégies :** FIFO, Weighted (RDV 80% / Sans RDV 20%), Priority

### Enums
```php
// User roles
enum UserRole: string {
    case ADMIN = 'ADMIN';
    case AGENT = 'AGENT';
    case DISPLAY = 'DISPLAY';
    case KIOSK = 'KIOSK';
}

// Ticket status
enum TicketStatus: string {
    case CREATED = 'CREATED';
    case PENDING = 'PENDING';
    case CALLED = 'CALLED';
    case IN_SERVICE = 'IN_SERVICE';
    case DONE = 'DONE';
    case NO_SHOW = 'NO_SHOW';
    case CANCELLED = 'CANCELLED';
}

// Device types
enum DeviceType: string {
    case KIOSK = 'KIOSK';
    case DISPLAY = 'DISPLAY';
}

// Ticket channels
enum TicketChannel: string {
    case KIOSK = 'KIOSK';
    case WEB = 'WEB';
    case WHATSAPP = 'WHATSAPP';
    case API = 'API';
}
```

## 🎨 Architecture Frontend (PWA)

### Pages principales
```typescript
// 1. KIOSK - Borne tactile (/kiosk/{site})
interface KioskProps {
  site: Site;
  services: Service[];
  counters: Counter[];
}
// → Grille de boutons services + compteurs d'attente
// → Création ticket → Impression + QR code

// 2. OPERATOR - Interface agent (/operator/{site})  
interface OperatorProps {
  site: Site;
  services: Service[];
  tickets: Ticket[];
  counters: Counter[];
}
// → Onglets par service + actions Call/Done/Transfer
// → Temps réel via Echo

// 3. DISPLAY - Écran TV (/display/{site})
interface DisplayProps {
  site: Site;
  currentTickets: Ticket[]; // 5-10 derniers appelés
  waitingQueues: QueueStatus[];
  announcements: Announcement[];
}
// → Affichage public + TTS optionnel

// 4. ADMIN - Dashboard (/admin)
interface AdminProps {
  sites: Site[];
  metrics: SiteMetrics;
  users: User[];
}
// → CRUD + Analytics + Configuration
```

### Composants réutilisables
```typescript
// UI Kit
<ServiceButton service={service} waitingCount={12} />
<TicketCard ticket={ticket} actions={['call','done','transfer']} />
<QueueDisplay tickets={tickets} />
<MetricsChart data={metrics} type="hourly" />

// PWA Specific  
<OfflineIndicator />
<InstallPrompt />
<PrintTicket ticket={ticket} />
```

### État global (Zustand)
```typescript
interface AppStore {
  // Connection state
  isOnline: boolean;
  isConnected: boolean;
  
  // Site data
  currentSite: Site | null;
  services: Service[];
  tickets: Ticket[];
  
  // Actions
  createTicket: (serviceId: number) => Promise<Ticket>;
  callTicket: (ticketId: number, counterId: number) => Promise<void>;
  updateTicket: (ticket: Ticket) => void;
}
```

## ⚡ Système temps réel (WebSockets)

### Events Laravel
```php
// Événements principaux
TicketCreated    // Nouveau ticket créé
TicketUpdated    // Changement status/counter
QueueUpdated     // Mise à jour compteurs d'attente  
AnnouncementUpdated // Nouveau message écran TV
```

### Channels de diffusion
```php
// Canaux privés par contexte
"site.{siteId}"           // Global site (announcements, stats)
"service.{serviceId}"     // Tickets d'un service spécifique  
"display.{siteId}"        // Écrans TV du site
"operator.{userId}"       // Notifications agent spécifique
```

### Client Echo (TypeScript)
```typescript
// Configuration Echo
const echo = new Echo({
  broadcaster: 'pusher',
  key: import.meta.env.VITE_PUSHER_KEY,
  wsHost: import.meta.env.VITE_WS_HOST,
  wsPort: import.meta.env.VITE_WS_PORT,
  authEndpoint: '/broadcasting/auth'
});

// Hooks React pour WebSockets
export function useServiceQueue(serviceId: number) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  
  useEffect(() => {
    const channel = echo.private(`service.${serviceId}`);
    
    channel.listen('.ticket.created', handleTicketCreated)
           .listen('.ticket.updated', handleTicketUpdated);
    
    return () => echo.leave(`private-service.${serviceId}`);
  }, [serviceId]);
  
  return { tickets };
}
```

### Fallbacks offline
- **Polling** si WebSocket indisponible (toutes les 5s)
- **Cache Redux/Zustand** pour état local
- **Background Sync** pour rattraper les events manqués

## 🔧 API Endpoints

### Tickets
```http
POST   /api/tickets                    # Créer ticket
GET    /api/tickets/{id}              # Détails ticket
PUT    /api/tickets/{id}/call         # Appeler ticket  
PUT    /api/tickets/{id}/done         # Terminer ticket
PUT    /api/tickets/{id}/transfer     # Transférer ticket
PUT    /api/tickets/{id}/no-show      # Marquer absent
PUT    /api/tickets/{id}/cancel       # Annuler ticket
```

### Files d'attente
```http
GET    /api/sites/{id}/queue          # État files d'attente
GET    /api/services/{id}/next        # Prochain ticket à appeler
GET    /api/services/{id}/stats       # Statistiques service
GET    /api/services/{id}/tickets     # Tickets en attente
```

### Admin
```http
GET    /api/sites/{id}/metrics        # Métriques site
POST   /api/announcements             # Créer annonce
GET    /api/export/tickets.csv        # Export données
GET    /api/admin/dashboard           # Stats globales
```

### Payloads API
```json
// POST /api/tickets
{
  "site_id": 1,
  "service_id": 2,
  "priority": 1,
  "channel": "KIOSK"
}

// Response
{
  "id": 123,
  "number": "UR-042",
  "qr_url": "https://app.com/t/123",
  "position": 5,
  "estimated_wait": "15 min"
}
```

## 📱 PWA Features

### Manifest
```json
{
  "name": "SmartQueue - Gestion de file d'attente",
  "short_name": "SmartQueue",
  "description": "Système de gestion de file d'attente en temps réel",
  "start_url": "/",
  "display": "standalone", 
  "theme_color": "#059669",
  "background_color": "#ffffff",
  "orientation": "landscape-primary",
  "categories": ["medical", "business", "productivity"],
  "icons": [
    {
      "src": "/icons/192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### Service Worker stratégies
```javascript
// Cache Strategy
App Shell: Stale-While-Revalidate (1 hour)
API Data: Network-First (fallback cache 5min)
Assets: Cache-First (images, fonts)
Tickets Creation: Background Sync (retry offline)
```

### Fonctionnalités offline
- **IndexedDB** pour stocker tickets en attente de sync
- **Background Sync** pour envoyer les tickets créés offline
- **Cache API** pour les données statiques (services, sites)
- **Notification** quand retour en ligne avec sync des données

## 🔒 Sécurité & Performance

### Authentification & autorisation
- **Laravel Sanctum** pour tokens SPA
- **Policies** Laravel pour autorizations fines
- **Device tokens** pour bornes et écrans (JWT 7j)
- **Rate limiting** par IP et device

### Performance
```php
// Cache strategy
Site data: 1 hour (services, counters)
Queue status: 30 seconds  
Metrics: 5 minutes
User sessions: 24 hours

// Database indexes
Index: (site_id, status)
Index: (service_id, seq, created_at)  
Index: (site_id, service_id, status)
Unique: (service_id, seq, date)
```

### Sécurité
- **Rate Limiting :** 100 req/min par IP, 10 tickets/min par device
- **CORS :** Origins restreints pour API
- **CSRF :** Protection sur tous les formulaires
- **XSS :** Sanitization des inputs utilisateur
- **Data retention :** Purge auto des tickets > 30j

## 🗓️ Roadmap de développement (6 semaines)

### 📅 Semaine 1 - Fondations
**Backend base**
- [ ] Setup Laravel 12 + configuration
- [ ] Migrations complètes (10 tables)
- [ ] Models avec relations Eloquent
- [ ] Seeders (1 org, 1 site, 3 services)
- [ ] API endpoints CRUD basiques
- [ ] Tests unitaires Models + Services

**Frontend setup**  
- [ ] Configuration Inertia v2 + React 19
- [ ] Layout principal + navigation
- [ ] Pages statiques (/login, /dashboard)
- [ ] Authentification Sanctum

**Livrables :**
- Base de données opérationnelle
- API basique fonctionnelle
- Interface d'authentification

### 📅 Semaine 2 - Cœur métier
**Logique tickets**
- [ ] TicketService (création, transitions)
- [ ] QueueService (stratégies FIFO/weighted)
- [ ] Système de numérotation automatique
- [ ] Endpoints API tickets complets
- [ ] Tests intégration API

**Interface Operator**
- [ ] Page /operator avec onglets services
- [ ] Actions Call/Done/Transfer/NoShow
- [ ] Interface responsive tablettes

**Livrables :**
- Système de tickets opérationnel
- Interface agent fonctionnelle
- Tests API complets

### 📅 Semaine 3 - Temps réel
**WebSockets**
- [ ] Configuration Pusher/Soketi
- [ ] Events Laravel (TicketCreated, Updated, etc.)
- [ ] Channels + authorization
- [ ] Client Echo + hooks React

**Interface Display**
- [ ] Page /display écran TV
- [ ] Affichage tickets appelés + files
- [ ] Bandeaux announcements
- [ ] Auto-refresh + WebSocket sync

**Livrables :**
- Temps réel opérationnel
- Écrans TV fonctionnels
- Synchronisation multi-devices

### 📅 Semaine 4 - PWA & Kiosk
**Progressive Web App**
- [ ] Manifest + Service Worker
- [ ] Cache App Shell + assets
- [ ] IndexedDB pour offline
- [ ] Background Sync tickets

**Interface Kiosk**
- [ ] Page /kiosk avec boutons services  
- [ ] Création tickets offline/online
- [ ] Système impression tickets
- [ ] QR codes + modal confirmation

**Livrables :**
- PWA installable
- Bornes tactiles opérationnelles
- Système impression fonctionnel

### 📅 Semaine 5 - Admin & Analytics
**Dashboard Admin**
- [ ] CRUD Sites/Services/Users/Counters
- [ ] Configuration stratégies files
- [ ] Interface announcements

**Métriques**
- [ ] Calculs analytics (temps attente, throughput)
- [ ] Graphiques (Recharts/Chart.js)
- [ ] Export CSV/Excel
- [ ] Cache Redis métriques

**Livrables :**
- Dashboard admin complet
- Analytics et métriques
- Exports de données

### 📅 Semaine 6 - Finalisation
**Qualité & Tests**
- [ ] Tests E2E Playwright complets
- [ ] Audit sécurité + Policies
- [ ] Performance tuning
- [ ] Documentation utilisateur

**Déploiement**
- [ ] CI/CD GitHub Actions
- [ ] Configuration production
- [ ] Guide installation
- [ ] Formation utilisateurs

**Livrables :**
- Application production-ready
- Tests complets
- Documentation complète
- Déploiement automatisé

## 🚀 Déploiement

### Stack de production
```yaml
# Infrastructure recommandée
App: Laravel sur Forge/DigitalOcean App Platform
DB: MySQL 8.0 managé (PlanetScale/RDS)
Cache: Redis 7+ managé (Redis Cloud/ElastiCache)
WebSocket: Pusher (SaaS) ou Soketi (Docker)
CDN: Cloudflare pour assets statiques
SSL: Let's Encrypt automatique
Monitoring: Sentry + Laravel Telescope
```

### Variables d'environnement
```env
# Base
APP_NAME="SmartQueue"
APP_ENV=production
APP_URL=https://queue.example.com

# Database
DB_CONNECTION=mysql
DB_HOST=your-db-host
DB_DATABASE=smartqueue
DB_USERNAME=queue_user
DB_PASSWORD=secure_password

# Redis
REDIS_HOST=your-redis-host
REDIS_PASSWORD=redis_password

# WebSockets
PUSHER_APP_ID=your-app-id
PUSHER_APP_KEY=your-key
PUSHER_APP_SECRET=your-secret
PUSHER_HOST=your-host
PUSHER_PORT=443
PUSHER_SCHEME=https

# PWA
VAPID_PUBLIC_KEY=your-vapid-public
VAPID_PRIVATE_KEY=your-vapid-private
```

## 🔍 Points d'attention

### Performance critique
- **WebSockets :** Gérer les reconnexions automatiques
- **Database :** Index optimisés pour les requêtes fréquentes
- **Cache :** Redis pour les données temps réel
- **Offline :** Background Sync fiable

### UX/UI prioritaire
- **Bornes :** Interface intuitive, gros boutons, feedback immédiat
- **Écrans TV :** Lisibilité à distance, animations fluides
- **Agents :** Raccourcis clavier, workflow rapide
- **Mobile :** Design responsive pour tous les écrans

### Robustesse système
- **Fallbacks :** Polling si WebSocket échoue
- **Retry :** Mécanismes de relance automatique
- **Monitoring :** Alertes sur dysfonctionnements
- **Backup :** Sauvegarde données critiques

---

## 🎯 Objectifs de livraison

**Fonctionnalités essentielles :**
✅ Système de tickets avec numérotation auto
✅ Files d'attente intelligentes (FIFO/weighted/priority)  
✅ Temps réel via WebSockets sur tous les écrans
✅ PWA offline-first avec Background Sync
✅ Impression tickets + QR codes
✅ Analytics et métriques détaillées

**Interfaces opérationnelles :**
✅ Kiosk - Bornes tactiles (prise de tickets)
✅ Operator - Interface agents (gestion files)  
✅ Display - Écrans TV (affichage public)
✅ Admin - Dashboard (configuration + analytics)

**Qualité & Production :**
✅ Tests complets (Unit, Integration, E2E)
✅ Sécurité renforcée (Auth, Policies, Rate Limiting)
✅ Performance optimisée (Cache, Index, CDN)
✅ Déploiement automatisé (CI/CD)

---

*Plan créé le 2025-09-05*
*Durée estimée : 6 semaines*
*Stack : Laravel 12 + Inertia v2 + React 19 + PWA*