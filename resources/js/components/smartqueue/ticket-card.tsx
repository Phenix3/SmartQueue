import { Ticket } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Phone, CheckCircle, ArrowRight, Clock, XCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TicketCardProps {
    ticket: Ticket;
    onCall?: () => void;
    onDone?: () => void;
    onTransfer?: () => void;
    onNoShow?: () => void;
}

export function TicketCard({ ticket, onCall, onDone, onTransfer, onNoShow }: TicketCardProps) {
    const getStatusColor = (status: Ticket['status']) => {
        switch (status) {
            case 'PENDING': return 'bg-blue-100 text-blue-800';
            case 'CALLED': return 'bg-yellow-100 text-yellow-800';
            case 'IN_SERVICE': return 'bg-green-100 text-green-800';
            case 'DONE': return 'bg-gray-100 text-gray-800';
            case 'NO_SHOW': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusText = (status: Ticket['status']) => {
        switch (status) {
            case 'PENDING': return 'En attente';
            case 'CALLED': return 'Appelé';
            case 'IN_SERVICE': return 'En service';
            case 'DONE': return 'Terminé';
            case 'NO_SHOW': return 'Absent';
            default: return status;
        }
    };

    const canCall = ticket.status === 'PENDING';
    const canDone = ticket.status === 'CALLED' || ticket.status === 'IN_SERVICE';
    const canTransfer = ticket.status === 'CALLED' || ticket.status === 'IN_SERVICE';

    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-xl font-bold">
                        {ticket.number}
                    </CardTitle>
                    <Badge className={getStatusColor(ticket.status)}>
                        {getStatusText(ticket.status)}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {/* Informations ticket */}
                    <div className="flex items-center justify-between text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatDistanceToNow(new Date(ticket.created_at), { 
                                addSuffix: true,
                                locale: fr 
                            })}
                        </span>
                        {ticket.priority && (
                            <Badge variant="outline">
                                Priorité {ticket.priority}
                            </Badge>
                        )}
                    </div>

                    {/* Service info */}
                    <div className="text-sm">
                        <span className="font-medium" style={{ color: ticket.service?.color }}>
                            {ticket.service?.name}
                        </span>
                    </div>

                    {/* Guichet assigné */}
                    {ticket.counter && (
                        <div className="text-sm text-gray-600">
                            Guichet {ticket.counter.number}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                        {canCall && onCall && (
                            <Button 
                                onClick={onCall} 
                                size="sm" 
                                className="flex items-center gap-1"
                            >
                                <Phone className="w-4 h-4" />
                                Appeler
                            </Button>
                        )}

                        {canDone && onDone && (
                            <Button 
                                onClick={onDone} 
                                size="sm" 
                                variant="outline"
                                className="flex items-center gap-1"
                            >
                                <CheckCircle className="w-4 h-4" />
                                Terminer
                            </Button>
                        )}

                        {canTransfer && onTransfer && (
                            <Button 
                                onClick={onTransfer} 
                                size="sm" 
                                variant="outline"
                                className="flex items-center gap-1"
                            >
                                <ArrowRight className="w-4 h-4" />
                                Transférer
                            </Button>
                        )}

                        {canCall && onNoShow && (
                            <Button 
                                onClick={onNoShow} 
                                size="sm" 
                                variant="outline"
                                className="flex items-center gap-1 text-red-600 hover:text-red-700"
                            >
                                <XCircle className="w-4 h-4" />
                                Absent
                            </Button>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}