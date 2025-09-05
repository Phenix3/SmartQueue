import { Head } from '@inertiajs/react';
import { DisplayPageProps } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useEffect, useState } from 'react';

export default function DisplayPage({ site }: DisplayPageProps) {
    const [currentTime, setCurrentTime] = useState(new Date());

    // Mock data pour les tickets appelés récemment
    const [recentTickets] = useState(() => {
        const tickets = [];
        const statuses = ['CALLED', 'IN_SERVICE'];
        
        for (let i = 0; i < 6; i++) {
            const service = site.services[i % site.services.length];
            const counter = site.counters[i % site.counters.length];
            
            tickets.push({
                id: i,
                number: `${service.short_code}-${String(i + 1).padStart(3, '0')}`,
                service: service,
                counter: counter,
                status: statuses[i % statuses.length],
                called_at: new Date(Date.now() - Math.random() * 3600000).toISOString(),
            });
        }
        
        return tickets.sort((a, b) => new Date(b.called_at).getTime() - new Date(a.called_at).getTime());
    });

    // Mock data pour les files d'attente
    const [waitingQueues] = useState(() => {
        return site.services.map(service => ({
            service,
            waiting_count: Math.floor(Math.random() * 15) + 1,
        }));
    });

    // Mise à jour de l'heure
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        
        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <Head title={`Affichage - ${site.name}`} />
            
            <div className="min-h-screen bg-gradient-to-br from-blue-900 to-indigo-900 text-white">
                {/* Header */}
                <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
                    <div className="max-w-7xl mx-auto px-8 py-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-4xl font-bold mb-2">
                                    {site.name}
                                </h1>
                                <p className="text-xl text-white/80">
                                    Tableau d'affichage
                                </p>
                            </div>
                            <div className="text-right">
                                <div className="text-3xl font-bold">
                                    {currentTime.toLocaleTimeString('fr-FR', { 
                                        hour: '2-digit', 
                                        minute: '2-digit' 
                                    })}
                                </div>
                                <div className="text-lg text-white/80">
                                    {currentTime.toLocaleDateString('fr-FR', {
                                        weekday: 'long',
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto p-8 grid grid-cols-3 gap-8 h-[calc(100vh-140px)]">
                    {/* Colonne principale - Tickets appelés */}
                    <div className="col-span-2 space-y-6">
                        <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
                            <CardHeader>
                                <CardTitle className="text-2xl flex items-center gap-3">
                                    <Users className="w-8 h-8" />
                                    Tickets appelés
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {recentTickets.map((ticket, index) => (
                                        <div
                                            key={ticket.id}
                                            className={`p-6 rounded-lg border transition-all duration-500 ${
                                                index === 0
                                                    ? 'bg-green-500/20 border-green-400/50 scale-105'
                                                    : ticket.status === 'CALLED'
                                                    ? 'bg-yellow-500/20 border-yellow-400/50'
                                                    : 'bg-blue-500/20 border-blue-400/50'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-6">
                                                    <div className="text-center">
                                                        <div className={`text-4xl font-bold ${
                                                            index === 0 ? 'text-green-400' : 'text-white'
                                                        }`}>
                                                            {ticket.number}
                                                        </div>
                                                        <div className="text-sm text-white/80">
                                                            {ticket.service.name}
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="text-center">
                                                        <div className="text-3xl font-bold text-blue-400">
                                                            {ticket.counter.number}
                                                        </div>
                                                        <div className="text-sm text-white/80">
                                                            Guichet
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                <div className="flex items-center gap-4">
                                                    <Badge 
                                                        className={`px-4 py-2 text-lg ${
                                                            ticket.status === 'CALLED'
                                                                ? 'bg-yellow-500 text-yellow-950'
                                                                : 'bg-green-500 text-green-950'
                                                        }`}
                                                    >
                                                        {ticket.status === 'CALLED' ? 'Appelé' : 'En service'}
                                                    </Badge>
                                                    
                                                    <div className="text-right text-white/70">
                                                        <Clock className="w-5 h-5 mx-auto mb-1" />
                                                        <div className="text-sm">
                                                            {formatDistanceToNow(new Date(ticket.called_at), { 
                                                                addSuffix: true,
                                                                locale: fr 
                                                            })}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Colonne latérale - Files d'attente */}
                    <div className="space-y-6">
                        <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
                            <CardHeader>
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <Users className="w-6 h-6" />
                                    Files d'attente
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {waitingQueues.map(({ service, waiting_count }) => (
                                        <div 
                                            key={service.id}
                                            className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div 
                                                    className="w-4 h-4 rounded-full"
                                                    style={{ backgroundColor: service.color }}
                                                />
                                                <div>
                                                    <div className="font-semibold text-lg">
                                                        {service.short_code}
                                                    </div>
                                                    <div className="text-sm text-white/70">
                                                        {service.name}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-blue-400">
                                                    {waiting_count}
                                                </div>
                                                <div className="text-xs text-white/60">
                                                    en attente
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Annonces */}
                        {site.announcements && site.announcements.length > 0 && (
                            <Card className="bg-orange-500/20 backdrop-blur-sm border-orange-400/50 text-white">
                                <CardHeader>
                                    <CardTitle className="text-lg text-orange-400">
                                        📢 Annonces
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {site.announcements
                                            .filter(a => a.is_active)
                                            .map((announcement) => (
                                            <div 
                                                key={announcement.id}
                                                className="p-3 bg-white/10 rounded-lg text-sm"
                                            >
                                                {announcement.message}
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Instructions */}
                        <Card className="bg-white/5 backdrop-blur-sm border-white/20 text-white">
                            <CardContent className="p-4">
                                <div className="text-center text-sm space-y-2">
                                    <p className="text-white/80">
                                        🎫 Prenez votre ticket à la borne
                                    </p>
                                    <p className="text-white/80">
                                        📱 Scannez le QR code pour suivre
                                    </p>
                                    <p className="text-white/80">
                                        🔊 Écoutez l'appel de votre numéro
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}