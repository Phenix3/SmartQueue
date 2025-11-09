import { Head, router } from '@inertiajs/react';
import { OperatorPageProps, Ticket, Service } from '@/types';
import { TicketCard } from '@/components/smartqueue/ticket-card';
import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Clock, CheckCircle, AlertCircle, RefreshCw, Phone, UserCheck, Play, Wifi, ArrowRight } from 'lucide-react';
import { useOperatorUpdates } from '@/hooks/use-realtime-updates';
import { useToast } from '@/components/ui/toast';
import { useNotificationSound } from '@/hooks/use-notification-sound';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/api';

export default function OperatorPage({ site: initialSite }: OperatorPageProps) {
    const [site, setSite] = useState(initialSite);
    const [selectedCounter, setSelectedCounter] = useState<number>(initialSite.counters[0]?.id || 1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
    const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);
    const [ticketToTransfer, setTicketToTransfer] = useState<Ticket | null>(null);
    const [transferTargetService, setTransferTargetService] = useState<string>('');

    const { addToast, ToastContainer } = useToast();
    const { playNewTicketSound, playSuccessSound, playCallTicketSound } = useNotificationSound();
    
    const { refreshNow, isPolling } = useOperatorUpdates((updatedSite) => {
        const previousTicketCounts = site.services.reduce((acc, service) => {
            acc[service.id] = service.waiting_count || 0;
            return acc;
        }, {} as Record<number, number>);
        
        setSite(updatedSite);
        setLastUpdate(new Date());
        
        updatedSite.services.forEach(service => {
            const previousCount = previousTicketCounts[service.id] || 0;
            const currentCount = service.waiting_count || 0;
            
            if (currentCount > previousCount) {
                const newTickets = currentCount - previousCount;
                playNewTicketSound();
                addToast({
                    type: 'info',
                    title: 'Nouveaux tickets',
                    description: `${newTickets} nouveau${newTickets > 1 ? 'x' : ''} ticket${newTickets > 1 ? 's' : ''} pour ${service.name}`,
                    duration: 3000
                });
            }
        });
    });
    
    const handleTicketAction = async (ticketId: number, action: string, params: Record<string, any> = {}) => {
        setIsLoading(true);
        setError(null);
        
        try {
            const response = await api.post(`/tickets/${ticketId}/actions`, {
                action,
                counter_id: selectedCounter,
                ...params
            });
            
            const data = response.data;
            
            if (data.success) {
                refreshNow();
                
                const actionNames = {
                    'call': 'appelé',
                    'done': 'terminé',
                    'no_show': 'marqué absent',
                    'transfer': 'transféré',
                    'cancel': 'annulé'
                };
                
                if (action === 'call') playCallTicketSound();
                else playSuccessSound();
                
                addToast({
                    type: 'success',
                    title: 'Action réussie',
                    description: `Ticket ${actionNames[action as keyof typeof actionNames] || action} avec succès`,
                    duration: 2000
                });
            } else {
                setError(data.message || 'Une erreur est survenue');
                addToast({ type: 'error', title: 'Erreur', description: data.message });
            }
        } catch (err) {
            console.error('Error performing ticket action:', err);
            setError('Erreur de connexion');
        } finally {
            setIsLoading(false);
            setIsTransferDialogOpen(false);
        }
    };

    const openTransferDialog = (ticket: Ticket) => {
        setTicketToTransfer(ticket);
        setIsTransferDialogOpen(true);
    };

    const confirmTransfer = () => {
        if (ticketToTransfer && transferTargetService) {
            handleTicketAction(ticketToTransfer.id, 'transfer', { service_id: parseInt(transferTargetService) });
        }
    };
    
    const handleCallNext = async (serviceId: number) => {
        setIsLoading(true);
        setError(null);
        
        try {
            const response = await api.post(`/queue/call-next`, {
                service_id: serviceId,
                counter_id: selectedCounter
            });
            
            const data = response.data;
            
            if (data.success) {
                refreshNow();
                playCallTicketSound();
                addToast({
                    type: 'success',
                    title: 'Ticket appelé',
                    description: `Le prochain ticket a été appelé avec succès`,
                    duration: 2000
                });
            } else {
                setError(data.message || 'Aucun ticket en attente');
            }
        } catch (err) {
            console.error('Error calling next ticket:', err);
            setError('Erreur de connexion');
        } finally {
            setIsLoading(false);
        }
    };
    
    const getServiceTickets = (serviceId: number, status?: string) => {
        const service = site.services.find(s => s.id === serviceId);
        if (!service?.tickets) return [];
        
        let tickets = service.tickets;
        if (status) {
            tickets = tickets.filter(t => t.status === status);
        }
        return tickets;
    };

    const getServiceStats = (serviceId: number) => {
        const service = site.services.find(s => s.id === serviceId);
        if (!service) return { pending: 0, called: 0, inService: 0, completed: 0 };
        
        return {
            pending: service.waiting_count || 0,
            called: service.called_count || 0,
            inService: getServiceTickets(serviceId, 'IN_SERVICE').length,
            completed: service.completed_count || 0,
        };
    };

    const handleRefresh = () => {
        refreshNow();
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
                                <div className="flex items-center space-x-4">
                                    <p className="text-gray-600">
                                        Gestion des files d'attente - {new Date().toLocaleDateString('fr-FR')}
                                    </p>
                                    <div className="flex items-center text-sm">
                                        <div className={`w-2 h-2 rounded-full mr-2 ${isPolling ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                                        <span className="text-gray-500">
                                            {isPolling ? 'Temps réel' : 'Hors ligne'}
                                        </span>
                                        {lastUpdate && (
                                            <span className="text-gray-400 ml-2">
                                                • Mis à jour {lastUpdate.toLocaleTimeString('fr-FR')}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            
                            {/* Actions et sélection guichet */}
                            <div className="flex items-center gap-4">
                                <Button 
                                    onClick={handleRefresh}
                                    variant="outline" 
                                    size="sm"
                                    disabled={isLoading}
                                >
                                    <RefreshCw className={`w-4 h-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                                    Actualiser
                                </Button>
                                
                                <div className="flex items-center gap-2">
                                    <label className="text-sm font-medium text-gray-700">
                                        Guichet:
                                    </label>
                                    <div className="flex gap-1">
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
                        
                        {/* Error display */}
                        {error && (
                            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
                                <div className="flex items-center text-red-700">
                                    <AlertCircle className="w-5 h-5 mr-2" />
                                    {error}
                                </div>
                                <Button 
                                    onClick={() => setError(null)} 
                                    variant="ghost" 
                                    size="sm"
                                >
                                    ✕
                                </Button>
                            </div>
                        )}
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
                            const stats = getServiceStats(service.id);
                            const pendingTickets = getServiceTickets(service.id, 'PENDING');
                            const calledTickets = getServiceTickets(service.id, 'CALLED');
                            const inServiceTickets = getServiceTickets(service.id, 'IN_SERVICE');
                            
                            return (
                                <TabsContent key={service.id} value={service.id.toString()}>
                                    <div className="space-y-6">
                                        {/* Stats et actions service */}
                                        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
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
                                                        <Phone className="w-5 h-5 text-yellow-600" />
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
                                                        <UserCheck className="w-5 h-5 text-green-600" />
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
                                                                {stats.completed}
                                                            </p>
                                                            <p className="text-sm text-gray-600">Terminés</p>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                            
                                            {/* Action rapide */}
                                            <Card className="bg-blue-50 border-blue-200">
                                                <CardContent className="p-4 flex items-center justify-center">
                                                    <Button 
                                                        onClick={() => handleCallNext(service.id)}
                                                        disabled={isLoading || stats.pending === 0}
                                                        className="bg-blue-600 hover:bg-blue-700 w-full"
                                                        size="sm"
                                                    >
                                                        <Play className="w-4 h-4 mr-1" />
                                                        Appeler suivant
                                                    </Button>
                                                </CardContent>
                                            </Card>
                                        </div>

                                        {/* Tickets en attente */}
                                        {pendingTickets.length > 0 && (
                                            <Card>
                                                <CardHeader>
                                                    <CardTitle className="flex items-center gap-2">
                                                        <Clock className="w-5 h-5 text-blue-600" />
                                                        Tickets en attente ({pendingTickets.length})
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                                                        {pendingTickets.map((ticket) => (
                                                            <TicketCard
                                                                key={ticket.id}
                                                                ticket={ticket}
                                                                onCall={() => handleTicketAction(ticket.id, 'call')}
                                                                onDone={() => handleTicketAction(ticket.id, 'done')}
                                                                onTransfer={() => openTransferDialog(ticket)}
                                                                onNoShow={() => handleTicketAction(ticket.id, 'no_show')}
                                                            />
                                                        ))}
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        )}

                                        {/* Tickets appelés et en service */}
                                        {(calledTickets.length > 0 || inServiceTickets.length > 0) && (
                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                                {calledTickets.length > 0 && (
                                                    <Card>
                                                        <CardHeader>
                                                            <CardTitle className="flex items-center gap-2">
                                                                <Phone className="w-5 h-5 text-yellow-600" />
                                                                Tickets appelés ({calledTickets.length})
                                                            </CardTitle>
                                                        </CardHeader>
                                                        <CardContent>
                                                            <div className="space-y-4">
                                                                {calledTickets.map((ticket) => (
                                                                    <TicketCard
                                                                        key={ticket.id}
                                                                        ticket={ticket}
                                                                        onCall={() => handleTicketAction(ticket.id, 'call')}
                                                                        onDone={() => handleTicketAction(ticket.id, 'done')}
                                                                        onTransfer={() => openTransferDialog(ticket)}
                                                                        onNoShow={() => handleTicketAction(ticket.id, 'no_show')}
                                                                    />
                                                                ))}
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                )}
                                                
                                                {inServiceTickets.length > 0 && (
                                                    <Card>
                                                        <CardHeader>
                                                            <CardTitle className="flex items-center gap-2">
                                                                <UserCheck className="w-5 h-5 text-green-600" />
                                                                En cours de service ({inServiceTickets.length})
                                                            </CardTitle>
                                                        </CardHeader>
                                                        <CardContent>
                                                            <div className="space-y-4">
                                                                {inServiceTickets.map((ticket) => (
                                                                    <TicketCard
                                                                        key={ticket.id}
                                                                        ticket={ticket}
                                                                        onCall={() => handleTicketAction(ticket.id, 'call')}
                                                                        onDone={() => handleTicketAction(ticket.id, 'done')}
                                                                        onTransfer={() => openTransferDialog(ticket)}
                                                                        onNoShow={() => handleTicketAction(ticket.id, 'no_show')}
                                                                    />
                                                                ))}
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                )}
                                            </div>
                                        )}

                                        {/* Message si aucun ticket */}
                                        {pendingTickets.length === 0 && calledTickets.length === 0 && inServiceTickets.length === 0 && (
                                            <Card>
                                                <CardContent className="py-12">
                                                    <div className="text-center text-gray-500">
                                                        <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                                        <p className="text-lg font-medium mb-2">Aucun ticket actif</p>
                                                        <p>Tous les clients ont été servis ou aucun ticket n'a été créé pour ce service aujourd'hui.</p>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        )}
                                    </div>
                                </TabsContent>
                            );
                        })}
                    </Tabs>
                </div>
            </div>

            {/* Transfer Dialog */}
            <Dialog open={isTransferDialogOpen} onOpenChange={setIsTransferDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Transférer le ticket {ticketToTransfer?.number}</DialogTitle>
                        <DialogDescription>
                            Sélectionnez le nouveau service pour ce ticket. Le ticket sera remis en attente dans la nouvelle file.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Select onValueChange={setTransferTargetService} value={transferTargetService}>
                            <SelectTrigger>
                                <SelectValue placeholder="Choisir un service..." />
                            </SelectTrigger>
                            <SelectContent>
                                {site.services
                                    .filter(s => s.id !== ticketToTransfer?.service.id)
                                    .map(s => (
                                        <SelectItem key={s.id} value={s.id.toString()}>
                                            {s.name}
                                        </SelectItem>
                                    ))
                                }
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsTransferDialogOpen(false)}>
                            Annuler
                        </Button>
                        <Button onClick={confirmTransfer} disabled={!transferTargetService || isLoading}>
                            {isLoading ? 'Transfert...' : 'Confirmer le transfert'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <ToastContainer />
        </>
    );
}