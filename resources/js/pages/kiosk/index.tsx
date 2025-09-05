import { Head } from '@inertiajs/react';
import { KioskPageProps } from '@/types';
import { ServiceButton } from '@/components/smartqueue/service-button';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QrCode, Printer, Home } from 'lucide-react';

export default function KioskPage({ site }: KioskPageProps) {
    const [selectedService, setSelectedService] = useState<number | null>(null);
    const [createdTicket, setCreatedTicket] = useState<any | null>(null);

    const handleServiceSelect = (serviceId: number) => {
        setSelectedService(serviceId);
        
        // Simulation création ticket (à remplacer par appel API)
        const service = site.services.find(s => s.id === serviceId);
        if (service) {
            const mockTicket = {
                id: Math.floor(Math.random() * 1000),
                number: `${service.short_code}-${String(Math.floor(Math.random() * 999) + 1).padStart(3, '0')}`,
                service: service.name,
                position: Math.floor(Math.random() * 10) + 1,
                estimated_wait: `${Math.floor(Math.random() * 20) + 5} min`,
                qr_url: `https://smartqueue.app/ticket/${Math.floor(Math.random() * 1000)}`
            };
            setCreatedTicket(mockTicket);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleReset = () => {
        setSelectedService(null);
        setCreatedTicket(null);
    };

    if (createdTicket) {
        return (
            <>
                <Head title={`Ticket créé - ${site.name}`} />
                
                <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-8">
                    <Card className="w-full max-w-md shadow-xl">
                        <CardHeader className="text-center bg-green-500 text-white">
                            <CardTitle className="text-2xl">
                                Ticket créé avec succès !
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 text-center space-y-6">
                            {/* Numéro de ticket */}
                            <div className="space-y-2">
                                <div className="text-4xl font-bold text-green-600">
                                    {createdTicket.number}
                                </div>
                                <div className="text-lg text-gray-600">
                                    {createdTicket.service}
                                </div>
                            </div>

                            {/* Position et temps d'attente */}
                            <div className="grid grid-cols-2 gap-4 text-center">
                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {createdTicket.position}
                                    </div>
                                    <div className="text-sm text-blue-800">
                                        Position
                                    </div>
                                </div>
                                <div className="bg-orange-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-orange-600">
                                        {createdTicket.estimated_wait}
                                    </div>
                                    <div className="text-sm text-orange-800">
                                        Attente estimée
                                    </div>
                                </div>
                            </div>

                            {/* QR Code placeholder */}
                            <div className="bg-gray-100 p-6 rounded-lg">
                                <QrCode className="w-24 h-24 mx-auto mb-2 text-gray-600" />
                                <div className="text-sm text-gray-600">
                                    Scannez pour suivre votre ticket
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="space-y-3">
                                <Button 
                                    onClick={handlePrint}
                                    className="w-full bg-blue-600 hover:bg-blue-700"
                                >
                                    <Printer className="w-5 h-5 mr-2" />
                                    Imprimer le ticket
                                </Button>
                                
                                <Button 
                                    onClick={handleReset}
                                    variant="outline"
                                    className="w-full"
                                >
                                    <Home className="w-5 h-5 mr-2" />
                                    Retour à l'accueil
                                </Button>
                            </div>

                            {/* Instructions */}
                            <div className="text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
                                Gardez votre ticket. Vous serez appelé lorsque ce sera votre tour.
                                Suivez l'avancement sur l'écran d'affichage.
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title={`Borne - ${site.name}`} />
            
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
                {/* Header */}
                <div className="bg-white shadow-sm border-b">
                    <div className="max-w-4xl mx-auto px-8 py-6">
                        <div className="text-center">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                {site.name}
                            </h1>
                            <p className="text-lg text-gray-600">
                                Sélectionnez le service souhaité pour prendre un ticket
                            </p>
                        </div>
                    </div>
                </div>

                {/* Services Grid */}
                <div className="max-w-4xl mx-auto p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {site.services.map((service) => (
                            <ServiceButton
                                key={service.id}
                                service={service}
                                onClick={() => handleServiceSelect(service.id)}
                                disabled={!service.is_active}
                            />
                        ))}
                    </div>

                    {/* Instructions */}
                    <Card className="mt-8 bg-white/80">
                        <CardContent className="p-6">
                            <div className="text-center space-y-4">
                                <h3 className="text-xl font-semibold text-gray-800">
                                    Instructions
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-600">
                                    <div className="text-center">
                                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                            <span className="text-xl font-bold text-blue-600">1</span>
                                        </div>
                                        <p>Sélectionnez votre service</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                            <span className="text-xl font-bold text-green-600">2</span>
                                        </div>
                                        <p>Récupérez votre ticket</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                            <span className="text-xl font-bold text-orange-600">3</span>
                                        </div>
                                        <p>Attendez votre appel</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}