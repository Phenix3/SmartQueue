import { Head, router } from '@inertiajs/react';
import { DisplayPageProps } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Clock, TrendingUp, Volume2, Wifi, ChevronRight, WifiOff } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useEffect, useState } from 'react';
import { useDisplayUpdates } from '@/hooks/use-realtime-updates';

export default function DisplayPage({ site: initialSite, recentTickets: initialTickets, currentDateTime }: DisplayPageProps) {
    const [currentTime, setCurrentTime] = useState(new Date(currentDateTime));
    const [ticketQueue, setTicketQueue] = useState(initialTickets);
    const [site, setSite] = useState(initialSite);
    const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

    // Real-time updates
    const { isPolling } = useDisplayUpdates((data) => {
        if (data.recentTickets) {
            setTicketQueue(data.recentTickets);
        }
        if (data.site) {
            setSite(data.site);
        }
        setLastUpdate(new Date());
    });

    // Update time every second
    useEffect(() => {
        const timeInterval = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        
        return () => clearInterval(timeInterval);
    }, []);

    // Auto-scroll for long lists
    useEffect(() => {
        if (ticketQueue.length > 6) {
            const scrollInterval = setInterval(() => {
                const container = document.getElementById('tickets-container');
                if (container) {
                    container.scrollBy({ top: 200, behavior: 'smooth' });
                    if (container.scrollTop + container.clientHeight >= container.scrollHeight) {
                        container.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                }
            }, 10000);
            
            return () => clearInterval(scrollInterval);
        }
    }, [ticketQueue.length]);

    const getStatusInfo = (status: string) => {
        switch (status) {
            case 'CALLED':
                return {
                    text: 'Appelé',
                    color: 'bg-yellow-500',
                    textColor: 'text-yellow-900',
                    bgColor: 'bg-yellow-50',
                    icon: Volume2
                };
            case 'IN_SERVICE':
                return {
                    text: 'En service',
                    color: 'bg-green-500',
                    textColor: 'text-green-900',
                    bgColor: 'bg-green-50',
                    icon: Users
                };
            default:
                return {
                    text: status,
                    color: 'bg-gray-500',
                    textColor: 'text-gray-900',
                    bgColor: 'bg-gray-50',
                    icon: Clock
                };
        }
    };

    const totalWaiting = site.services.reduce((sum, service) => sum + (service.waiting_count || 0), 0);
    const totalServed = site.services.reduce((sum, service) => sum + (service.served_count || 0), 0);
    
    // Calculer le temps d'attente moyen en évitant NaN
    const totalWaitTime = site.services.reduce((sum, service) => sum + (service.average_wait_time || 0), 0);
    const servicesWithData = site.services.filter(service => (service.average_wait_time || 0) > 0).length;
    const avgWaitTime = servicesWithData > 0 ? totalWaitTime / servicesWithData : 0;

    return (
        <>
            <Head title={`Affichage - ${site.name}`} />
            
            <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 text-white overflow-hidden">
                {/* Header avec informations principales */}
                <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
                    <div className="max-w-7xl mx-auto px-8 py-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-4xl font-bold text-white mb-2">
                                    {site.name}
                                </h1>
                                <div className="flex items-center text-white/80 text-lg">
                                    {isPolling ? (
                                        <Wifi className="w-5 h-5 mr-2 text-green-400" />
                                    ) : (
                                        <WifiOff className="w-5 h-5 mr-2 text-red-400" />
                                    )}
                                    Système de file d'attente en temps réel
                                    {lastUpdate && (
                                        <span className="ml-4 text-sm text-white/60">
                                            • Mis à jour {lastUpdate.toLocaleTimeString('fr-FR')}
                                        </span>
                                    )}
                                </div>
                            </div>
                            
                            {/* Horloge et date */}
                            <div className="text-right">
                                <div className="text-5xl font-mono font-bold text-white">
                                    {format(currentTime, 'HH:mm:ss', { locale: fr })}
                                </div>
                                <div className="text-xl text-white/80">
                                    {format(currentTime, 'EEEE dd MMMM yyyy', { locale: fr })}
                                </div>
                            </div>
                        </div>
                        
                        {/* Statistiques du jour */}
                        <div className="mt-6 grid grid-cols-3 gap-6">
                            <div className="bg-white/15 backdrop-blur-sm rounded-lg p-4 text-center">
                                <div className="text-3xl font-bold text-white">
                                    {totalWaiting}
                                </div>
                                <div className="text-white/80">En attente</div>
                            </div>
                            
                            <div className="bg-white/15 backdrop-blur-sm rounded-lg p-4 text-center">
                                <div className="text-3xl font-bold text-white">
                                    {totalServed}
                                </div>
                                <div className="text-white/80">Servis aujourd'hui</div>
                            </div>
                            
                            <div className="bg-white/15 backdrop-blur-sm rounded-lg p-4 text-center">
                                <div className="text-3xl font-bold text-white">
                                    {avgWaitTime > 0 ? `${Math.round(avgWaitTime)}min` : '--'}
                                </div>
                                <div className="text-white/80">Temps d'attente moyen</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-280px)]">
                    {/* Tickets appelés récemment */}
                    <div className="lg:col-span-2">
                        <Card className="h-full bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
                            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                                <CardTitle className="text-2xl flex items-center">
                                    <Volume2 className="w-6 h-6 mr-3" />
                                    Tickets appelés
                                </CardTitle>
                            </CardHeader>
                            
                            <CardContent className="p-0 h-[calc(100%-80px)] overflow-hidden">
                                {ticketQueue.length > 0 ? (
                                    <div 
                                        id="tickets-container" 
                                        className="h-full overflow-y-auto scrollbar-hide"
                                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                                    >
                                        <div className="space-y-1 p-4">
                                            {ticketQueue.map((ticket, index) => {
                                                const statusInfo = getStatusInfo(ticket.status);
                                                const StatusIcon = statusInfo.icon;
                                                
                                                return (
                                                    <div
                                                        key={`${ticket.id}-${index}`}
                                                        className={`
                                                            flex items-center justify-between p-4 rounded-lg transition-all duration-500
                                                            ${statusInfo.bgColor} border-l-4 ${statusInfo.color}
                                                            ${index === 0 ? 'ring-2 ring-yellow-400 scale-[1.02] shadow-lg' : ''}
                                                            hover:shadow-md
                                                        `}
                                                    >
                                                        <div className="flex items-center space-x-4">
                                                            {/* Numéro de ticket */}
                                                            <div className="flex items-center">
                                                                <div 
                                                                    className="text-4xl font-bold mr-4"
                                                                    style={{ color: ticket.service.color }}
                                                                >
                                                                    {ticket.number}
                                                                </div>
                                                                
                                                                <div>
                                                                    <div className="text-lg font-semibold text-gray-800">
                                                                        {ticket.service.name}
                                                                    </div>
                                                                    <div className="text-sm text-gray-600">
                                                                        {ticket.counter.name}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="flex items-center space-x-4">
                                                            {/* Statut */}
                                                            <Badge 
                                                                className={`${statusInfo.color} text-white px-3 py-1 text-sm flex items-center`}
                                                            >
                                                                <StatusIcon className="w-4 h-4 mr-1" />
                                                                {statusInfo.text}
                                                            </Badge>
                                                            
                                                            {/* Temps depuis l'appel */}
                                                            <div className="text-sm text-gray-600 min-w-[100px] text-right">
                                                                {formatDistanceToNow(new Date(ticket.called_at), { 
                                                                    addSuffix: true, 
                                                                    locale: fr 
                                                                })}
                                                            </div>
                                                            
                                                            {/* Animation pour le premier ticket */}
                                                            {index === 0 && (
                                                                <ChevronRight className="w-6 h-6 text-yellow-600 animate-pulse" />
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-full flex items-center justify-center">
                                        <div className="text-center text-gray-500">
                                            <Volume2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                            <p className="text-xl mb-2">Aucun ticket appelé récemment</p>
                                            <p>Les prochains tickets appelés s'afficheront ici</p>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Panel des services et files d'attente */}
                    <div className="space-y-6">
                        {/* État des services */}
                        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
                            <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white">
                                <CardTitle className="text-xl flex items-center">
                                    <TrendingUp className="w-5 h-5 mr-2" />
                                    État des services
                                </CardTitle>
                            </CardHeader>
                            
                            <CardContent className="p-4">
                                <div className="space-y-3">
                                    {site.services.map((service) => (
                                        <div 
                                            key={service.id} 
                                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                                        >
                                            <div className="flex items-center">
                                                <div 
                                                    className="w-4 h-4 rounded-full mr-3"
                                                    style={{ backgroundColor: service.color }}
                                                />
                                                <div>
                                                    <div className="font-medium text-gray-800">
                                                        {service.name}
                                                    </div>
                                                    <div className="text-sm text-gray-600">
                                                        {service.short_code}
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="text-right">
                                                <div className="text-lg font-bold text-blue-600">
                                                    {service.waiting_count || 0}
                                                </div>
                                                <div className="text-xs text-gray-500">en attente</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Annonces */}
                        {site.announcements && site.announcements.length > 0 && (
                            <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
                                <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-700 text-white">
                                    <CardTitle className="text-xl">Informations</CardTitle>
                                </CardHeader>
                                
                                <CardContent className="p-4">
                                    <div className="space-y-3">
                                        {site.announcements.slice(0, 3).map((announcement) => (
                                            <div key={announcement.id} className="p-3 bg-purple-50 border-l-4 border-purple-500 rounded">
                                                <div className="font-medium text-purple-900 text-sm">
                                                    {announcement.title}
                                                </div>
                                                {announcement.message && (
                                                    <div className="text-purple-700 text-xs mt-1">
                                                        {announcement.message}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Guichets actifs */}
                        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
                            <CardHeader className="bg-gradient-to-r from-orange-600 to-orange-700 text-white">
                                <CardTitle className="text-xl">Guichets</CardTitle>
                            </CardHeader>
                            
                            <CardContent className="p-4">
                                <div className="grid grid-cols-1 gap-2">
                                    {site.counters.map((counter) => (
                                        <div 
                                            key={counter.id}
                                            className="flex items-center justify-between p-2 bg-gray-50 rounded"
                                        >
                                            <div className="font-medium text-gray-800">
                                                {counter.name}
                                            </div>
                                            <div className="flex items-center">
                                                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                                                <span className="text-sm text-green-600">Actif</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}