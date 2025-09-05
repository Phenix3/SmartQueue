// SmartQueue Service Worker
// Version: 1.0.0
const CACHE_NAME = 'smartqueue-v1';
const OFFLINE_CACHE_NAME = 'smartqueue-offline-v1';

// Ressources essentielles à mettre en cache
const CACHE_RESOURCES = [
  '/',
  '/kiosk',
  '/operator', 
  '/display',
  '/build/assets/app.css',
  '/build/assets/app.js',
  '/manifest.json'
];

// Ressources pour le mode hors ligne
const OFFLINE_RESOURCES = [
  '/offline',
  '/build/assets/app.css'
];

// URLs d'API à intercepter pour la synchronisation
const API_ROUTES = [
  '/api/tickets',
  '/api/queue/call-next',
  '/api/sites'
];

// Base de données IndexedDB pour les données hors ligne
let db;

// Initialiser IndexedDB
async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SmartQueueDB', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };
    
    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      
      // Store pour les actions en attente (offline)
      if (!database.objectStoreNames.contains('pendingActions')) {
        const store = database.createObjectStore('pendingActions', { 
          keyPath: 'id', 
          autoIncrement: true 
        });
        store.createIndex('timestamp', 'timestamp', { unique: false });
        store.createIndex('type', 'type', { unique: false });
      }
      
      // Store pour les données en cache
      if (!database.objectStoreNames.contains('cachedData')) {
        const dataStore = database.createObjectStore('cachedData', { keyPath: 'key' });
      }
    };
  });
}

// Installation du Service Worker
self.addEventListener('install', event => {
  console.log('[SW] Installing Service Worker');
  
  event.waitUntil(
    Promise.all([
      // Mise en cache des ressources principales
      caches.open(CACHE_NAME).then(cache => {
        console.log('[SW] Caching app shell');
        return cache.addAll(CACHE_RESOURCES);
      }),
      
      // Mise en cache des ressources hors ligne
      caches.open(OFFLINE_CACHE_NAME).then(cache => {
        console.log('[SW] Caching offline resources');
        return cache.addAll(OFFLINE_RESOURCES);
      }),
      
      // Initialiser la base de données
      initDB()
    ]).then(() => {
      console.log('[SW] Installation completed');
      // Forcer l'activation immédiate
      return self.skipWaiting();
    })
  );
});

// Activation du Service Worker
self.addEventListener('activate', event => {
  console.log('[SW] Activating Service Worker');
  
  event.waitUntil(
    Promise.all([
      // Nettoyer les anciens caches
      caches.keys().then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== CACHE_NAME && cacheName !== OFFLINE_CACHE_NAME) {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      }),
      
      // Prendre le contrôle de tous les clients
      self.clients.claim()
    ]).then(() => {
      console.log('[SW] Activation completed');
    })
  );
});

// Intercepter les requêtes réseau
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Stratégies différentes selon le type de ressource
  if (request.method === 'GET') {
    // Pages HTML - Cache First avec fallback
    if (request.headers.get('accept')?.includes('text/html')) {
      event.respondWith(handlePageRequest(request));
    }
    // Assets statiques - Cache First
    else if (url.pathname.startsWith('/build/') || url.pathname.startsWith('/icons/')) {
      event.respondWith(handleStaticAsset(request));
    }
    // API GET - Network First avec cache
    else if (url.pathname.startsWith('/api/')) {
      event.respondWith(handleAPIGet(request));
    }
  }
  
  // API POST/PUT/DELETE - Gestion hors ligne
  else if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method) && url.pathname.startsWith('/api/')) {
    event.respondWith(handleAPIWrite(request));
  }
});

// Gestion des requêtes de pages
async function handlePageRequest(request) {
  try {
    // Essayer le réseau d'abord
    const networkResponse = await fetch(request);
    
    // Mettre en cache la réponse si succès
    if (networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Network failed, trying cache:', request.url);
    
    // Fallback vers le cache
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Fallback vers la page hors ligne si disponible
    const url = new URL(request.url);
    if (url.pathname === '/' || url.pathname.startsWith('/kiosk') || 
        url.pathname.startsWith('/operator') || url.pathname.startsWith('/display')) {
      return caches.match('/offline');
    }
    
    // Dernière tentative avec index
    return caches.match('/');
  }
}

// Gestion des assets statiques
async function handleStaticAsset(request) {
  const cachedResponse = await caches.match(request);
  
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Failed to load static asset:', request.url);
    throw error;
  }
}

// Gestion des requêtes API GET
async function handleAPIGet(request) {
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Mettre en cache les données API importantes
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] API GET failed, trying cache:', request.url);
    
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      // Ajouter un header pour indiquer que c'est du cache
      const response = cachedResponse.clone();
      response.headers.set('X-From-Cache', 'true');
      return response;
    }
    
    throw error;
  }
}

// Gestion des requêtes API d'écriture (POST/PUT/DELETE)
async function handleAPIWrite(request) {
  try {
    // Essayer d'envoyer immédiatement
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      return networkResponse;
    }
    
    // Si échec du réseau, stocker pour synchronisation plus tard
    throw new Error('Network request failed');
  } catch (error) {
    console.log('[SW] API write failed, storing for later sync:', request.url);
    
    // Stocker l'action pour synchronisation ultérieure
    await storeOfflineAction(request);
    
    // Retourner une réponse "acceptée" 
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Action enregistrée et sera synchronisée dès la reconnexion',
        offline: true,
        timestamp: Date.now()
      }),
      {
        status: 202,
        statusText: 'Accepted (Offline)',
        headers: {
          'Content-Type': 'application/json',
          'X-Offline-Action': 'true'
        }
      }
    );
  }
}

// Stocker une action pour synchronisation hors ligne
async function storeOfflineAction(request) {
  if (!db) await initDB();
  
  const action = {
    url: request.url,
    method: request.method,
    headers: {},
    body: await request.text(),
    timestamp: Date.now(),
    type: 'api-call'
  };
  
  // Copier les headers importants
  for (const [key, value] of request.headers.entries()) {
    if (['content-type', 'authorization', 'x-csrf-token'].includes(key.toLowerCase())) {
      action.headers[key] = value;
    }
  }
  
  const transaction = db.transaction(['pendingActions'], 'readwrite');
  const store = transaction.objectStore('pendingActions');
  await store.add(action);
  
  console.log('[SW] Stored offline action:', action);
}

// Écouter les messages du client principal
self.addEventListener('message', event => {
  const { type, data } = event.data;
  
  switch (type) {
    case 'SYNC_OFFLINE_ACTIONS':
      syncOfflineActions().then(result => {
        event.ports[0].postMessage({ success: true, result });
      }).catch(error => {
        event.ports[0].postMessage({ success: false, error: error.message });
      });
      break;
      
    case 'CLEAR_CACHE':
      clearAllCaches().then(() => {
        event.ports[0].postMessage({ success: true });
      }).catch(error => {
        event.ports[0].postMessage({ success: false, error: error.message });
      });
      break;
      
    case 'GET_CACHE_STATUS':
      getCacheStatus().then(status => {
        event.ports[0].postMessage({ success: true, status });
      });
      break;
  }
});

// Synchroniser les actions hors ligne
async function syncOfflineActions() {
  if (!db) await initDB();
  
  const transaction = db.transaction(['pendingActions'], 'readonly');
  const store = transaction.objectStore('pendingActions');
  const actions = await store.getAll();
  
  const results = [];
  
  for (const action of actions) {
    try {
      const request = new Request(action.url, {
        method: action.method,
        headers: action.headers,
        body: action.body || undefined
      });
      
      const response = await fetch(request);
      
      if (response.ok) {
        // Supprimer l'action de la base après succès
        const deleteTransaction = db.transaction(['pendingActions'], 'readwrite');
        const deleteStore = deleteTransaction.objectStore('pendingActions');
        await deleteStore.delete(action.id);
        
        results.push({ action: action.id, success: true });
        console.log('[SW] Synced offline action:', action.id);
      } else {
        results.push({ action: action.id, success: false, error: 'HTTP Error' });
      }
    } catch (error) {
      results.push({ action: action.id, success: false, error: error.message });
    }
  }
  
  return results;
}

// Nettoyer tous les caches
async function clearAllCaches() {
  const cacheNames = await caches.keys();
  return Promise.all(
    cacheNames.map(cacheName => caches.delete(cacheName))
  );
}

// Obtenir le statut du cache
async function getCacheStatus() {
  const cacheNames = await caches.keys();
  const status = {};
  
  for (const cacheName of cacheNames) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    status[cacheName] = keys.length;
  }
  
  return status;
}

// Background Sync (si supporté)
self.addEventListener('sync', event => {
  console.log('[SW] Background sync triggered:', event.tag);
  
  if (event.tag === 'sync-offline-actions') {
    event.waitUntil(syncOfflineActions());
  }
});

// Notification de mise à jour disponible
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

console.log('[SW] Service Worker loaded successfully');