import { Head } from '@inertiajs/react';
import { OperatorPageProps, Ticket } from '@/types';
import { TicketCard } from '@/components/smartqueue/ticket-card';
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Clock, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

export default function OperatorPage({ site }: OperatorPageProps) {
    const [selectedCounter, setSelectedCounter] = useState<number | null>(null);
    const [tickets, setTickets] = useState<Record<number, Ticket[]>>(() => {
        // Mock tickets par service pour la démonstration
        const mockTickets: Record<number, Ticket[]> = {};
        
        site.services.forEach(service => {
            const serviceTickets: Ticket[] = [];
            
            // Générer des tickets de démo
            for (let i = 0; i < service.waiting_count; i++) {
                const statuses: Ticket['status'][] = ['PENDING', 'CALLED', 'IN_SERVICE'];
                const randomStatus = statuses[i % statuses.length];
                
                serviceTickets.push({
                    id: service.id * 100 + i,
                    site_id: site.id,
                    service_id: service.id,
                    number: `${service.short_code}-${String(i + 1).padStart(3, '0')}`,
                    seq: i + 1,
                    status: randomStatus,
                    priority: i === 0 ? 1 : null,
                    channel: 'KIOSK',
                    counter_id: randomStatus !== 'PENDING' ? site.counters[0]?.id || null : null,
                    called_at: randomStatus !== 'PENDING' ? new Date(Date.now() - Math.random() * 3600000).toISOString() : null,
                    finished_at: null,
                    created_at: new Date(Date.now() - Math.random() * 3600000).toISOString(),
                    updated_at: new Date().toISOString(),
                    service: service,
                    counter: randomStatus !== 'PENDING' ? site.counters[0] : undefined,
                });
            }
            
            mockTickets[service.id] = serviceTickets;
        });
        
        return mockTickets;
    });

    const handleCall = (ticket: Ticket) => {
        if (!selectedCounter) {
            alert('Veuillez sélectionner un guichet');
            return;
        }
        
        setTickets(prev => ({
            ...prev,
            [ticket.service_id]: prev[ticket.service_id].map(t => 
                t.id === ticket.id 
                    ? { ...t, status: 'CALLED', counter_id: selectedCounter, called_at: new Date().toISOString() }
                    : t
            )
        }));
    };

    const handleDone = (ticket: Ticket) => {
        setTickets(prev => ({
            ...prev,
            [ticket.service_id]: prev[ticket.service_id].map(t => 
                t.id === ticket.id 
                    ? { ...t, status: 'DONE', finished_at: new Date().toISOString() }
                    : t
            )
        }));
    };

    const handleNoShow = (ticket: Ticket) => {
        setTickets(prev => ({
            ...prev,
            [ticket.service_id]: prev[ticket.service_id].map(t => 
                t.id === ticket.id 
                    ? { ...t, status: 'NO_SHOW', finished_at: new Date().toISOString() }
                    : t
            )
        }));
    };

    const handleTransfer = (ticket: Ticket) => {
        // Logique de transfert - pour l'instant simple reset
        setTickets(prev => ({
            ...prev,
            [ticket.service_id]: prev[ticket.service_id].map(t => 
                t.id === ticket.id 
                    ? { ...t, status: 'PENDING', counter_id: null, called_at: null }
                    : t
            )
        }));
    };

    const getServiceStats = (serviceId: number) => {
        const serviceTickets = tickets[serviceId] || [];
        return {
            pending: serviceTickets.filter(t => t.status === 'PENDING').length,
            called: serviceTickets.filter(t => t.status === 'CALLED').length,
            inService: serviceTickets.filter(t => t.status === 'IN_SERVICE').length,
            done: serviceTickets.filter(t => t.status === 'DONE').length,
        };
    };

    return (
        <>
            <Head title={`Opérateur - ${site.name}`} />
            
            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <div className="bg-white shadow-sm border-b">
                    <div className="max-w-7xl mx-auto px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    Interface Opérateur - {site.name}
                                </h1>
                                <p className="text-gray-600">
                                    Gestion des files d'attente
                                </p>
                            </div>
                            
                            {/* Sélection guichet */}
                            <div className="flex items-center gap-4">
                                <label className="text-sm font-medium text-gray-700">
                                    Guichet actuel:
                                </label>
                                <div className="flex gap-2">
                                    {site.counters.map(counter => (
                                        <Button
                                            key={counter.id}
                                            variant={selectedCounter === counter.id ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => setSelectedCounter(counter.id)}
                                        >
                                            {counter.name}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto p-6">
                    <Tabs defaultValue={site.services[0]?.id.toString()} className="space-y-6">
                        {/* Onglets services */}
                        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-4">
                            {site.services.map((service) => {
                                const stats = getServiceStats(service.id);
                                return (
                                    <TabsTrigger 
                                        key={service.id} 
                                        value={service.id.toString()}
                                        className="flex items-center gap-2"
                                    >
                                        <div 
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: service.color }}
                                        />
                                        {service.short_code}
                                        <Badge variant="secondary">
                                            {stats.pending}
                                        </Badge>
                                    </TabsTrigger>
                                );
                            })}
                        </TabsList>

                        {/* Contenu par service */}
                        {site.services.map((service) => {
                            const serviceTickets = tickets[service.id] || [];
                            const stats = getServiceStats(service.id);
                            
                            return (
                                <TabsContent key={service.id} value={service.id.toString()}>
                                    <div className="space-y-6">
                                        {/* Stats service */}
                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                            <Card>
                                                <CardContent className="p-4">
                                                    <div className="flex items-center gap-2">
                                                        <Clock className="w-5 h-5 text-blue-600" />
                                                        <div>
                                                            <p className="text-2xl font-bold text-blue-600">
                                                                {stats.pending}
                                                            </p>
                                                            <p className="text-sm text-gray-600">En attente</p>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                            
                                            <Card>
                                                <CardContent className="p-4">
                                                    <div className="flex items-center gap-2">
                                                        <AlertCircle className="w-5 h-5 text-yellow-600" />
                                                        <div>
                                                            <p className="text-2xl font-bold text-yellow-600">
                                                                {stats.called}
                                                            </p>
                                                            <p className="text-sm text-gray-600">Appelés</p>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                            
                                            <Card>
                                                <CardContent className="p-4">
                                                    <div className="flex items-center gap-2">
                                                        <Users className="w-5 h-5 text-green-600" />
                                                        <div>
                                                            <p className="text-2xl font-bold text-green-600">
                                                                {stats.inService}
                                                            </p>
                                                            <p className="text-sm text-gray-600">En service</p>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                            
                                            <Card>
                                                <CardContent className="p-4">
                                                    <div className="flex items-center gap-2">
                                                        <CheckCircle className="w-5 h-5 text-gray-600" />
                                                        <div>
                                                            <p className="text-2xl font-bold text-gray-600">
                                                                {stats.done}
                                                            </p>
                                                            <p className="text-sm text-gray-600">Terminés</p>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>

                                        {/* Liste tickets */}
                                        <Card>
                                            <CardHeader>
                                                <div className="flex items-center justify-between">
                                                    <CardTitle className="flex items-center gap-2">
                                                        <div 
                                                            className="w-4 h-4 rounded-full"
                                                            style={{ backgroundColor: service.color }}
                                                        />
                                                        {service.name} - Tickets actifs
                                                    </CardTitle>
                                                    <Button size="sm" variant="outline">
                                                        <RefreshCw className="w-4 h-4 mr-1" />
                                                        Actualiser
                                                    </Button>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                {serviceTickets.length > 0 ? (
                                                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                                                        {serviceTickets
                                                            .filter(ticket => ticket.status !== 'DONE')
                                                            .map((ticket) => (
                                                            <TicketCard
                                                                key={ticket.id}
                                                                ticket={ticket}
                                                                onCall={() => handleCall(ticket)}
                                                                onDone={() => handleDone(ticket)}
                                                                onTransfer={() => handleTransfer(ticket)}
                                                                onNoShow={() => handleNoShow(ticket)}
                                                            />
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-8 text-gray-500">
                                                        <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                                        <p>Aucun ticket en cours pour ce service</p>
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    </div>
                                </TabsContent>
                            );
                        })}
                    </Tabs>
                </div>
            </div>
        </>
    );
}