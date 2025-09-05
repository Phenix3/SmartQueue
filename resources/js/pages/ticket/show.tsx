import { Head } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QRCode } from '@/components/smartqueue/qr-code';
import { Clock, MapPin, Users, ArrowLeft, RefreshCw } from 'lucide-react';
import { router } from '@inertiajs/react';

interface TicketShowProps {
    ticket: {
        id: number;
        number: string;
        status: string;
        position: number;
        estimated_wait_minutes: number;
        created_at: string;
        called_at?: string;
        service: {
            name: string;
            color: string;
        };
        site: {
            name: string;
        };
    };
}

export default function TicketShow({ ticket }: TicketShowProps) {
    const handleRefresh = () => {
        router.reload({ only: ['ticket'] });
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'PENDING':
                return 'En attente';
            case 'CALLED':
                return 'Appelé';
            case 'IN_SERVICE':
                return 'En service';
            case 'COMPLETED':
                return 'Terminé';
            case 'CANCELLED':
                return 'Annulé';
            case 'NO_SHOW':
                return 'Absent';
            default:
                return status;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING':
                return 'text-blue-600 bg-blue-50';
            case 'CALLED':
                return 'text-green-600 bg-green-50';
            case 'IN_SERVICE':
                return 'text-purple-600 bg-purple-50';
            case 'COMPLETED':
                return 'text-gray-600 bg-gray-50';
            case 'CANCELLED':
                return 'text-red-600 bg-red-50';
            case 'NO_SHOW':
                return 'text-orange-600 bg-orange-50';
            default:
                return 'text-gray-600 bg-gray-50';
        }
    };

    return (
        <>
            <Head title={`Ticket ${ticket.number} - ${ticket.site.name}`} />
            
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
                <Card className="w-full max-w-md shadow-xl">
                    <CardHeader className="text-center" style={{ backgroundColor: ticket.service.color || '#059669' }}>
                        <CardTitle className="text-2xl text-white">
                            {ticket.site.name}
                        </CardTitle>
                        <div className="text-white/90 text-sm">
                            Ticket de file d'attente
                        </div>
                    </CardHeader>
                    
                    <CardContent className="p-8 text-center space-y-6">
                        {/* Numéro de ticket */}
                        <div className="space-y-2">
                            <div 
                                className="text-5xl font-bold"
                                style={{ color: ticket.service.color || '#059669' }}
                            >
                                {ticket.number}
                            </div>
                            <div className="text-xl text-gray-700">
                                {ticket.service.name}
                            </div>
                        </div>

                        {/* Statut */}
                        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(ticket.status)}`}>
                            {getStatusText(ticket.status)}
                        </div>

                        {/* Informations de position */}
                        {ticket.status === 'PENDING' && (
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {ticket.position}
                                    </div>
                                    <div className="text-sm text-blue-800 flex items-center justify-center">
                                        <Users className="w-4 h-4 mr-1" />
                                        Position
                                    </div>
                                </div>
                                <div className="bg-orange-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-orange-600">
                                        {ticket.estimated_wait_minutes}m
                                    </div>
                                    <div className="text-sm text-orange-800 flex items-center justify-center">
                                        <Clock className="w-4 h-4 mr-1" />
                                        Attente
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* QR Code */}
                        <div className="bg-gray-100 p-6 rounded-lg">
                            <QRCode 
                                value={window.location.href}
                                size={120}
                                className="mx-auto mb-2"
                            />
                            <div className="text-sm text-gray-600">
                                Partagez ce QR code pour suivre le ticket
                            </div>
                        </div>

                        {/* Informations additionnelles */}
                        <div className="text-sm text-gray-500 space-y-1">
                            <div className="flex items-center justify-center">
                                <MapPin className="w-4 h-4 mr-1" />
                                {ticket.site.name}
                            </div>
                            <div>
                                Créé le {new Date(ticket.created_at).toLocaleString('fr-FR')}
                            </div>
                            {ticket.called_at && (
                                <div>
                                    Appelé le {new Date(ticket.called_at).toLocaleString('fr-FR')}
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="space-y-3 pt-4">
                            <Button 
                                onClick={handleRefresh}
                                className="w-full bg-blue-600 hover:bg-blue-700"
                            >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Actualiser le statut
                            </Button>
                            
                            <Button 
                                onClick={() => router.visit('/kiosk')}
                                variant="outline"
                                className="w-full"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Retour à l'accueil
                            </Button>
                        </div>

                        {/* Instructions */}
                        {ticket.status === 'PENDING' && (
                            <div className="text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
                                <p className="font-medium mb-1">Instructions:</p>
                                <p>• Gardez ce ticket accessible</p>
                                <p>• Surveillez l'écran d'affichage</p>
                                <p>• Présentez-vous rapidement quand votre numéro est appelé</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}