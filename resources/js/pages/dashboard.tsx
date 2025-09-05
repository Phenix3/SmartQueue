import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Monitor, Smartphone, Tv, Settings, QrCode, Users } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Dashboard() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-6">
                {/* Header */}
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold">SmartQueue Dashboard</h1>
                    <p className="text-gray-600">Système de gestion de file d'attente en temps réel</p>
                </div>

                {/* Pages SmartQueue */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {/* Borne Kiosk */}
                    <Card className="group hover:shadow-lg transition-all">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-lg font-medium">
                                Borne Kiosk
                            </CardTitle>
                            <Smartphone className="h-6 w-6 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <p className="text-sm text-gray-600">
                                    Interface tactile pour la prise de tickets par les clients.
                                    Grille de services avec compteurs d'attente.
                                </p>
                                <Link href="/kiosk/1">
                                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                                        <QrCode className="w-4 h-4 mr-2" />
                                        Ouvrir la borne
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Interface Opérateur */}
                    <Card className="group hover:shadow-lg transition-all">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-lg font-medium">
                                Interface Opérateur
                            </CardTitle>
                            <Monitor className="h-6 w-6 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <p className="text-sm text-gray-600">
                                    Gestion des files d'attente par les agents. 
                                    Appel, transfert et suivi des tickets.
                                </p>
                                <Link href="/operator/1">
                                    <Button className="w-full bg-green-600 hover:bg-green-700">
                                        <Users className="w-4 h-4 mr-2" />
                                        Interface agent
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Écran d'affichage */}
                    <Card className="group hover:shadow-lg transition-all">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-lg font-medium">
                                Écran d'affichage
                            </CardTitle>
                            <Tv className="h-6 w-6 text-purple-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <p className="text-sm text-gray-600">
                                    Affichage TV pour les clients. Tickets appelés,
                                    files d'attente et annonces.
                                </p>
                                <Link href="/display/1">
                                    <Button className="w-full bg-purple-600 hover:bg-purple-700">
                                        <Tv className="w-4 h-4 mr-2" />
                                        Écran public
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Informations système */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-2">
                                <Users className="w-5 h-5 text-blue-600" />
                                <div>
                                    <p className="text-2xl font-bold text-blue-600">3</p>
                                    <p className="text-sm text-blue-800">Services actifs</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    
                    <Card className="bg-green-50 border-green-200">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-2">
                                <Monitor className="w-5 h-5 text-green-600" />
                                <div>
                                    <p className="text-2xl font-bold text-green-600">3</p>
                                    <p className="text-sm text-green-800">Guichets disponibles</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    
                    <Card className="bg-purple-50 border-purple-200">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-2">
                                <QrCode className="w-5 h-5 text-purple-600" />
                                <div>
                                    <p className="text-2xl font-bold text-purple-600">Demo</p>
                                    <p className="text-sm text-purple-800">Mode démonstration</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Instructions */}
                <Card className="bg-gray-50 border-gray-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-gray-800">
                            <Settings className="w-5 h-5" />
                            Instructions d'utilisation
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-3 text-sm">
                            <div>
                                <h4 className="font-semibold text-blue-600 mb-2">
                                    🎫 Borne Kiosk
                                </h4>
                                <ul className="space-y-1 text-gray-600">
                                    <li>• Interface pour les clients</li>
                                    <li>• Sélection du service</li>
                                    <li>• Impression du ticket</li>
                                    <li>• Mode plein écran recommandé</li>
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-semibold text-green-600 mb-2">
                                    👨‍💼 Interface Opérateur
                                </h4>
                                <ul className="space-y-1 text-gray-600">
                                    <li>• Gestion par les agents</li>
                                    <li>• Appel des tickets</li>
                                    <li>• Actions Terminer/Transférer</li>
                                    <li>• Sélection du guichet actuel</li>
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-semibold text-purple-600 mb-2">
                                    📺 Écran d'affichage
                                </h4>
                                <ul className="space-y-1 text-gray-600">
                                    <li>• Affichage public TV</li>
                                    <li>• Tickets appelés récents</li>
                                    <li>• Files d'attente en cours</li>
                                    <li>• Mode plein écran recommandé</li>
                                </ul>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}