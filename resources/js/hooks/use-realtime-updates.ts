import { useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';

export interface RealtimeConfig {
    interval?: number; // Interval in milliseconds (default: 15000)
    only?: string[]; // Only refresh these props
    preserveScroll?: boolean;
    onUpdate?: (data: any) => void;
    onError?: (error: any) => void;
}

export function useRealtimeUpdates(config: RealtimeConfig = {}) {
    const {
        interval = 15000,
        only = [],
        preserveScroll = true,
        onUpdate,
        onError
    } = config;

    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const isActiveRef = useRef(true);

    // Check if page is visible to avoid unnecessary requests
    const handleVisibilityChange = () => {
        isActiveRef.current = !document.hidden;
        
        if (document.hidden && intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        } else if (!document.hidden && !intervalRef.current) {
            startPolling();
        }
    };

    const startPolling = () => {
        if (intervalRef.current) return;

        intervalRef.current = setInterval(() => {
            if (!isActiveRef.current) return;

            router.reload({
                only,
                preserveScroll,
                onSuccess: (page) => {
                    onUpdate?.(page.props);
                },
                onError: (errors) => {
                    onError?.(errors);
                }
            });
        }, interval);
    };

    useEffect(() => {
        // Start polling immediately
        startPolling();

        // Listen for visibility changes to pause/resume polling
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [interval]);

    // Manual refresh function
    const refreshNow = () => {
        router.reload({
            only,
            preserveScroll,
            onSuccess: (page) => {
                onUpdate?.(page.props);
            },
            onError: (errors) => {
                onError?.(errors);
            }
        });
    };

    return {
        refreshNow,
        isPolling: intervalRef.current !== null
    };
}

// Hook spécialisé pour les tickets
export function useTicketUpdates(onTicketUpdate?: (tickets: any[]) => void) {
    return useRealtimeUpdates({
        interval: 10000, // Plus fréquent pour les tickets
        only: ['recentTickets', 'site'],
        onUpdate: (data) => {
            if (data.recentTickets) {
                onTicketUpdate?.(data.recentTickets);
            }
        }
    });
}

// Hook pour l'interface opérateur
export function useOperatorUpdates(onSiteUpdate?: (site: any) => void) {
    return useRealtimeUpdates({
        interval: 8000, // Très fréquent pour les opérateurs
        only: ['site'],
        onUpdate: (data) => {
            if (data.site) {
                onSiteUpdate?.(data.site);
            }
        }
    });
}

// Hook pour l'écran d'affichage
export function useDisplayUpdates(onDisplayUpdate?: (data: any) => void) {
    return useRealtimeUpdates({
        interval: 5000, // Très fréquent pour l'affichage public
        only: ['recentTickets', 'site', 'currentDateTime'],
        onUpdate: onDisplayUpdate
    });
}