import React, { useEffect, useState } from 'react';
import { usePWA, usePWANotifications } from '@/hooks/use-pwa';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, RefreshCw, Wifi, WifiOff, Bell, X, CheckCircle } from 'lucide-react';

export function PWAManager() {
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);
  const [showOfflineNotice, setShowOfflineNotice] = useState(false);
  
  const {
    status,
    installApp,
    applyUpdate,
    syncOfflineActions,
    requestNotificationPermission,
    showNotification
  } = usePWA({
    onInstallPrompt: () => setShowInstallPrompt(true),
    onUpdateAvailable: () => setShowUpdatePrompt(true),
    onOffline: () => setShowOfflineNotice(true),
    onOnline: () => {
      setShowOfflineNotice(false);
      showNotification?.('Connexion rétablie', {
        body: 'SmartQueue est de nouveau en ligne. Synchronisation en cours...',
        tag: 'connection-restored'
      });
    }
  });

  const { permission, requestPermission } = usePWANotifications();

  // Auto-request notification permission for operators and display
  useEffect(() => {
    const currentPath = window.location.pathname;
    if ((currentPath.includes('/operator') || currentPath.includes('/display')) && 
        permission === 'default') {
      // Demander les permissions après un délai pour ne pas être intrusif
      setTimeout(() => {
        requestPermission();
      }, 5000);
    }
  }, [permission, requestPermission]);

  const handleInstall = async () => {
    try {
      await installApp();
      setShowInstallPrompt(false);
    } catch (error) {
      console.error('Installation failed:', error);
    }
  };

  const handleUpdate = () => {
    applyUpdate();
    setShowUpdatePrompt(false);
  };

  const handleSyncOffline = async () => {
    const result = await syncOfflineActions();
    if (result.success) {
      showNotification?.('Synchronisation réussie', {
        body: 'Toutes vos actions hors ligne ont été synchronisées.',
        tag: 'sync-complete'
      });
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {/* Prompt d'installation PWA */}
      {showInstallPrompt && status.isInstallable && !status.isInstalled && (
        <Card className="bg-blue-50 border-blue-200 shadow-lg animate-slide-in">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <Download className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900">Installer SmartQueue</h3>
                <p className="text-sm text-blue-700 mt-1">
                  Installez l'app pour un accès rapide et des fonctionnalités hors ligne.
                </p>
                <div className="flex space-x-2 mt-3">
                  <Button 
                    onClick={handleInstall} 
                    size="sm" 
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Installer
                  </Button>
                  <Button 
                    onClick={() => setShowInstallPrompt(false)} 
                    variant="outline" 
                    size="sm"
                  >
                    Plus tard
                  </Button>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowInstallPrompt(false)}
                className="p-1 h-auto"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Prompt de mise à jour */}
      {showUpdatePrompt && (
        <Card className="bg-green-50 border-green-200 shadow-lg animate-slide-in">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <RefreshCw className="w-5 h-5 text-green-600 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-green-900">Mise à jour disponible</h3>
                <p className="text-sm text-green-700 mt-1">
                  Une nouvelle version de SmartQueue est disponible.
                </p>
                <div className="flex space-x-2 mt-3">
                  <Button 
                    onClick={handleUpdate} 
                    size="sm" 
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Mettre à jour
                  </Button>
                  <Button 
                    onClick={() => setShowUpdatePrompt(false)} 
                    variant="outline" 
                    size="sm"
                  >
                    Ignorer
                  </Button>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowUpdatePrompt(false)}
                className="p-1 h-auto"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notice hors ligne */}
      {showOfflineNotice && (
        <Card className="bg-orange-50 border-orange-200 shadow-lg animate-slide-in">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <WifiOff className="w-5 h-5 text-orange-600 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-orange-900">Mode hors ligne</h3>
                <p className="text-sm text-orange-700 mt-1">
                  Vous travaillez hors ligne. Vos actions seront synchronisées automatiquement.
                </p>
                {status.syncStatus === 'idle' && (
                  <Button 
                    onClick={handleSyncOffline} 
                    size="sm" 
                    variant="outline"
                    className="mt-2"
                  >
                    Synchroniser maintenant
                  </Button>
                )}
                {status.syncStatus === 'syncing' && (
                  <div className="flex items-center mt-2 text-sm text-orange-600">
                    <RefreshCw className="w-4 h-4 animate-spin mr-1" />
                    Synchronisation...
                  </div>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowOfflineNotice(false)}
                className="p-1 h-auto"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Demande de permission pour les notifications */}
      {permission === 'default' && (window.location.pathname.includes('/operator') || window.location.pathname.includes('/display')) && (
        <Card className="bg-purple-50 border-purple-200 shadow-lg animate-slide-in">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <Bell className="w-5 h-5 text-purple-600 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-purple-900">Notifications</h3>
                <p className="text-sm text-purple-700 mt-1">
                  Activez les notifications pour être alerté des nouveaux tickets.
                </p>
                <div className="flex space-x-2 mt-3">
                  <Button 
                    onClick={requestPermission} 
                    size="sm" 
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    Activer
                  </Button>
                  <Button 
                    onClick={() => {/* Gérer le refus */}} 
                    variant="outline" 
                    size="sm"
                  >
                    Non merci
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Indicateur de statut en bas à droite */}
      <div className="fixed bottom-4 right-4">
        <div className={`
          flex items-center space-x-2 px-3 py-2 rounded-full text-xs font-medium shadow-lg
          ${status.isOnline 
            ? 'bg-green-100 text-green-800 border border-green-200' 
            : 'bg-red-100 text-red-800 border border-red-200'
          }
        `}>
          {status.isOnline ? (
            <Wifi className="w-3 h-3" />
          ) : (
            <WifiOff className="w-3 h-3" />
          )}
          <span>{status.isOnline ? 'En ligne' : 'Hors ligne'}</span>
          
          {status.hasServiceWorker && (
            <>
              <span>•</span>
              <span>PWA</span>
            </>
          )}
          
          {status.syncStatus === 'syncing' && (
            <>
              <span>•</span>
              <RefreshCw className="w-3 h-3 animate-spin" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Style CSS pour l'animation
const style = `
  @keyframes slide-in {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  .animate-slide-in {
    animation: slide-in 0.3s ease-out;
  }
`;