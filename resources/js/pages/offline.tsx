import { Head } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { WifiOff, RefreshCw, Smartphone, Monitor, Users } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function OfflinePage() {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [retryCount, setRetryCount] = useState(0);
    
    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            // Recharger automatiquement quand la connexion revient
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        };
        
        const handleOffline = () => setIsOnline(false);
        
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);
    
    const handleRetry = () => {
        setRetryCount(prev => prev + 1);
        
        // Essayer de recharger la page
        if (navigator.onLine) {
            window.location.reload();
        } else {
            // Simuler une tentative de reconnexion
            setTimeout(() => {
                if (navigator.onLine) {
                    window.location.reload();
                }
            }, 2000);
        }
    };
    
    const goToInterface = (path: string) => {
        if (isOnline) {
            window.location.href = path;
        }
    };

    return (
        <>
            <Head title="Mode hors ligne - SmartQueue" />
            
            <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center p-4">
                <Card className="w-full max-w-2xl shadow-xl">
                    <CardHeader className="text-center bg-orange-500 text-white">
                        <CardTitle className="text-3xl flex items-center justify-center">
                            <WifiOff className="w-8 h-8 mr-3" />
                            Mode Hors Ligne
                        </CardTitle>
                    </CardHeader>
                    
                    <CardContent className="p-8">
                        <div className="text-center space-y-6">
                            {/* Statut de connexion */}
                            <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
                                isOnline 
                                    ? 'bg-green-100 text-green-800 border border-green-200' 
                                    : 'bg-red-100 text-red-800 border border-red-200'
                            }`}>
                                <div className={`w-2 h-2 rounded-full mr-2 ${
                                    isOnline ? 'bg-green-500' : 'bg-red-500'
                                }`} />
                                {isOnline ? 'Connexion rétablie' : 'Pas de connexion Internet'}
                            </div>

                            <div className="space-y-4">
                                <h2 className="text-2xl font-bold text-gray-800">
                                    SmartQueue fonctionne hors ligne
                                </h2>
                                
                                <div className="text-gray-600 space-y-2">
                                    <p>
                                        Vous n'êtes pas connecté à Internet, mais certaines fonctionnalités 
                                        restent disponibles en mode hors ligne.
                                    </p>
                                    <p className="text-sm">
                                        Vos actions seront synchronisées automatiquement 
                                        dès que la connexion sera rétablie.
                                    </p>
                                </div>
                            </div>

                            {/* Fonctionnalités hors ligne */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                    <Smartphone className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                                    <h3 className="font-semibold text-blue-800">Interface Kiosk</h3>
                                    <p className="text-sm text-blue-600 mt-1">
                                        Création de tickets hors ligne
                                    </p>
                                    <Button 
                                        onClick={() => goToInterface('/kiosk')} 
                                        variant="outline" 
                                        size="sm" 
                                        className="mt-2 w-full"
                                        disabled={!isOnline}
                                    >
                                        Ouvrir
                                    </Button>
                                </div>
                                
                                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                    <Users className="w-8 h-8 text-green-600 mx-auto mb-2" />
                                    <h3 className="font-semibold text-green-800">Interface Opérateur</h3>
                                    <p className="text-sm text-green-600 mt-1">
                                        Gestion avec cache local
                                    </p>
                                    <Button 
                                        onClick={() => goToInterface('/operator')} 
                                        variant="outline" 
                                        size="sm" 
                                        className="mt-2 w-full"
                                        disabled={!isOnline}
                                    >
                                        Ouvrir
                                    </Button>
                                </div>
                                
                                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                                    <Monitor className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                                    <h3 className="font-semibold text-purple-800">Écran d'Affichage</h3>
                                    <p className="text-sm text-purple-600 mt-1">
                                        Dernières données en cache
                                    </p>
                                    <Button 
                                        onClick={() => goToInterface('/display')} 
                                        variant="outline" 
                                        size="sm" 
                                        className="mt-2 w-full"
                                        disabled={!isOnline}
                                    >
                                        Ouvrir
                                    </Button>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="space-y-4 pt-6 border-t border-gray-200">
                                <Button 
                                    onClick={handleRetry}
                                    className="w-full bg-orange-600 hover:bg-orange-700"
                                    disabled={isOnline}
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Réessayer la connexion
                                    {retryCount > 0 && ` (${retryCount})`}
                                </Button>
                                
                                {isOnline && (
                                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                        <div className="flex items-center text-green-800">
                                            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
                                            <span className="font-medium">Connexion rétablie !</span>
                                        </div>
                                        <p className="text-sm text-green-600 mt-1">
                                            Redirection automatique en cours...
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Informations techniques */}
                            <details className="text-left bg-gray-50 p-4 rounded-lg">
                                <summary className="cursor-pointer font-medium text-gray-700">
                                    Informations techniques
                                </summary>
                                <div className="mt-2 space-y-2 text-sm text-gray-600">
                                    <p><strong>PWA:</strong> Application Web Progressive activée</p>
                                    <p><strong>Service Worker:</strong> Actif pour le cache hors ligne</p>
                                    <p><strong>Stockage:</strong> IndexedDB pour la synchronisation</p>
                                    <p><strong>Statut navigateur:</strong> {navigator.onLine ? 'En ligne' : 'Hors ligne'}</p>
                                </div>
                            </details>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}