import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Plus, Users, Clock, Activity, Eye, Edit, Power, Settings } from 'lucide-react';

interface Site {
  id: number;
  name: string;
}

interface Service {
  id: number;
  name: string;
  short_code: string;
  color: string;
  description?: string;
  estimated_wait_minutes?: number;
  is_active: boolean;
  site: Site;
  tickets_today: number;
  tickets_total: number;
  average_processing_time: number;
  created_at: string;
}

interface Props {
  services: Service[];
  sites: Site[];
}

const ServicesIndex: React.FC<Props> = ({ services, sites }) => {
  const activeServices = services.filter(service => service.is_active);
  const totalTicketsToday = services.reduce((sum, service) => sum + (service.tickets_today || 0), 0);
  const averageWaitTime = services.length > 0 
    ? services.reduce((sum, service) => sum + (service.average_processing_time || 0), 0) / services.length
    : 0;

  const getStatusBadge = (service: Service) => {
    return service.is_active ? (
      <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Actif</span>
    ) : (
      <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">Inactif</span>
    );
  };

  const formatTime = (minutes: number) => {
    if (!minutes || minutes < 60) {
      return `${Math.round(minutes || 0)} min`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}min`;
  };

  const getActivityColor = (ticketsCount: number) => {
    if (ticketsCount >= 20) return 'text-red-600';
    if (ticketsCount >= 10) return 'text-orange-600';
    if (ticketsCount >= 5) return 'text-yellow-600';
    if (ticketsCount > 0) return 'text-green-600';
    return 'text-gray-600';
  };

  return (
    <>
      <Head title="Gestion des Services" />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Services</h1>
              <p className="text-gray-600 mt-2">Gérer tous les services de la plateforme</p>
            </div>
            <div className="flex space-x-3">
              <Link
                href="/admin/sites"
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Settings className="h-5 w-5 mr-2" />
                Gérer par Site
              </Link>
            </div>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Services</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{services.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Services Actifs</CardTitle>
                <Activity className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{activeServices.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tickets Aujourd'hui</CardTitle>
                <Activity className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{totalTicketsToday}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Temps d'Attente Moyen</CardTitle>
                <Clock className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {formatTime(averageWaitTime)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filtres par site */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin/services"
                className="px-3 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm hover:bg-blue-200 transition-colors"
              >
                Tous les services
              </Link>
              {sites.map((site) => (
                <Link
                  key={site.id}
                  href={`/admin/services?site=${site.id}`}
                  className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
                >
                  {site.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Liste des services */}
          <div className="space-y-6">
            {services.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Aucun service
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Les services sont gérés au niveau de chaque site.
                  </p>
                  <Link
                    href="/admin/sites"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Settings className="h-5 w-5 mr-2" />
                    Gérer les Sites
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {services.map((service) => (
                  <Card key={service.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: service.color }}
                            />
                            <CardTitle className="text-xl">{service.name}</CardTitle>
                            {getStatusBadge(service)}
                          </div>
                          
                          <div className="space-y-1 text-sm text-gray-600">
                            <div className="flex items-center">
                              <span className="font-medium">Code:</span>
                              <span className="ml-2 font-mono bg-gray-100 px-2 py-1 rounded text-xs">
                                {service.short_code}
                              </span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-medium">Site:</span>
                              <span className="ml-2">{service.site.name}</span>
                            </div>
                            {service.estimated_wait_minutes && (
                              <div className="flex items-center">
                                <Clock className="h-4 w-4 mr-1" />
                                <span className="font-medium">Temps estimé:</span>
                                <span className="ml-2">{formatTime(service.estimated_wait_minutes)}</span>
                              </div>
                            )}
                          </div>

                          {service.description && (
                            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                              {service.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent>
                      {/* Statistiques du service */}
                      <div className="grid grid-cols-3 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
                        <div className="text-center">
                          <div className={`text-lg font-semibold ${getActivityColor(service.tickets_today || 0)}`}>
                            {service.tickets_today || 0}
                          </div>
                          <div className="text-xs text-gray-600">Aujourd'hui</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-semibold text-blue-600">
                            {service.tickets_total || 0}
                          </div>
                          <div className="text-xs text-gray-600">Total</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-semibold text-orange-600">
                            {formatTime(service.average_processing_time || 0)}
                          </div>
                          <div className="text-xs text-gray-600">Temps moyen</div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex justify-between items-center pt-3 border-t">
                        <Link
                          href={`/admin/sites/${service.site.id}/services`}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          Gérer dans le site →
                        </Link>
                        
                        <div className="text-xs text-gray-500">
                          Créé le {new Date(service.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Note informative */}
          <div className="mt-8">
            <Card>
              <CardContent className="py-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">
                    💡 À propos de la gestion des services
                  </h4>
                  <p className="text-blue-800 text-sm">
                    Les services sont créés et configurés au niveau de chaque site. 
                    Cette page offre une vue d'ensemble de tous les services de la plateforme. 
                    Pour créer, modifier ou supprimer un service, rendez-vous dans la gestion du site correspondant.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default ServicesIndex;