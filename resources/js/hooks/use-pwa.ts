import { useState, useEffect, useCallback } from 'react';

interface PWAConfig {
  onUpdateAvailable?: () => void;
  onInstallPrompt?: () => void;
  onOffline?: () => void;
  onOnline?: () => void;
}

interface PWAStatus {
  isInstalled: boolean;
  isInstallable: boolean;
  isOnline: boolean;
  isUpdateAvailable: boolean;
  hasServiceWorker: boolean;
  syncStatus: 'idle' | 'syncing' | 'error';
}

export function usePWA(config: PWAConfig = {}) {
  const [status, setStatus] = useState<PWAStatus>({
    isInstalled: false,
    isInstallable: false,
    isOnline: navigator.onLine,
    isUpdateAvailable: false,
    hasServiceWorker: false,
    syncStatus: 'idle'
  });

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  // Installer le Service Worker
  const installServiceWorker = useCallback(async () => {
    if ('serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', reg);
        setRegistration(reg);
        setStatus(prev => ({ ...prev, hasServiceWorker: true }));

        // Écouter les mises à jour
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                setStatus(prev => ({ ...prev, isUpdateAvailable: true }));
                config.onUpdateAvailable?.();
              }
            });
          }
        });

        return reg;
      } catch (error) {
        console.error('Service Worker registration failed:', error);
        throw error;
      }
    }
    throw new Error('Service Worker not supported');
  }, []);

  // Appliquer la mise à jour du Service Worker
  const applyUpdate = useCallback(() => {
    if (registration?.waiting) {
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      window.location.reload();
    }
  }, [registration]);

  // Installer l'app PWA
  const installApp = useCallback(async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log('Install prompt outcome:', outcome);
      
      if (outcome === 'accepted') {
        setStatus(prev => ({ ...prev, isInstalled: true, isInstallable: false }));
        setDeferredPrompt(null);
      }
    }
  }, [deferredPrompt]);

  // Synchroniser les actions hors ligne
  const syncOfflineActions = useCallback(async () => {
    if (!registration) return { success: false, error: 'No service worker' };

    setStatus(prev => ({ ...prev, syncStatus: 'syncing' }));

    return new Promise((resolve) => {
      const messageChannel = new MessageChannel();
      
      messageChannel.port1.onmessage = (event) => {
        const { success, result, error } = event.data;
        setStatus(prev => ({ 
          ...prev, 
          syncStatus: success ? 'idle' : 'error' 
        }));
        resolve({ success, result, error });
      };

      registration.active?.postMessage(
        { type: 'SYNC_OFFLINE_ACTIONS' },
        [messageChannel.port2]
      );
    });
  }, [registration]);

  // Nettoyer le cache
  const clearCache = useCallback(async () => {
    if (!registration) return { success: false, error: 'No service worker' };

    return new Promise((resolve) => {
      const messageChannel = new MessageChannel();
      
      messageChannel.port1.onmessage = (event) => {
        resolve(event.data);
      };

      registration.active?.postMessage(
        { type: 'CLEAR_CACHE' },
        [messageChannel.port2]
      );
    });
  }, [registration]);

  // Obtenir le statut du cache
  const getCacheStatus = useCallback(async () => {
    if (!registration) return null;

    return new Promise((resolve) => {
      const messageChannel = new MessageChannel();
      
      messageChannel.port1.onmessage = (event) => {
        resolve(event.data.success ? event.data.status : null);
      };

      registration.active?.postMessage(
        { type: 'GET_CACHE_STATUS' },
        [messageChannel.port2]
      );
    });
  }, [registration]);

  // Enregistrer pour les notifications push
  const requestNotificationPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      throw new Error('Notifications not supported');
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }, []);

  // Envoyer une notification locale
  const showNotification = useCallback(async (title: string, options?: NotificationOptions) => {
    if (!registration || Notification.permission !== 'granted') {
      throw new Error('Notifications not permitted');
    }

    return registration.showNotification(title, {
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      vibrate: [200, 100, 200],
      tag: 'smartqueue',
      renotify: true,
      ...options
    });
  }, [registration]);

  // Détecter le mode d'affichage (standalone = installé)
  const detectInstallation = useCallback(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                        (window.navigator as any).standalone ||
                        document.referrer.includes('android-app://');
    
    setStatus(prev => ({ ...prev, isInstalled: isStandalone }));
  }, []);

  // Effets pour les événements du navigateur
  useEffect(() => {
    // Installation automatique du Service Worker
    installServiceWorker().catch(console.error);

    // Détecter l'installation initiale
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                        (window.navigator as any).standalone ||
                        document.referrer.includes('android-app://');
    
    setStatus(prev => ({ ...prev, isInstalled: isStandalone }));

    // Prompt d'installation PWA
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setStatus(prev => ({ ...prev, isInstallable: true }));
      config.onInstallPrompt?.();
    };

    // Événements en ligne/hors ligne
    const handleOnline = () => {
      setStatus(prev => ({ ...prev, isOnline: true }));
      config.onOnline?.();
      
      // Synchroniser automatiquement quand on revient en ligne
      if (registration) {
        syncOfflineActions();
      }
    };

    const handleOffline = () => {
      setStatus(prev => ({ ...prev, isOnline: false }));
      config.onOffline?.();
    };

    // Changement du mode d'affichage
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                          (window.navigator as any).standalone ||
                          document.referrer.includes('android-app://');
      setStatus(prev => ({ ...prev, isInstalled: isStandalone }));
    };

    // Écouter les événements
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    mediaQuery.addEventListener('change', handleDisplayModeChange);

    // Nettoyage
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      mediaQuery.removeEventListener('change', handleDisplayModeChange);
    };
  }, [installServiceWorker, registration, syncOfflineActions]);

  return {
    status,
    installApp,
    applyUpdate,
    syncOfflineActions,
    clearCache,
    getCacheStatus,
    requestNotificationPermission,
    showNotification
  };
}

// Hook simplifié pour les notifications PWA
export function usePWANotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result === 'granted';
    }
    return false;
  }, []);

  const showNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (permission === 'granted') {
      return new Notification(title, {
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        ...options
      });
    }
    return null;
  }, [permission]);

  return {
    permission,
    requestPermission,
    showNotification,
    isSupported: 'Notification' in window
  };
}