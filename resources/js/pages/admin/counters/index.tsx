import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Monitor, Users, Activity, Settings, UserCheck, Clock, MapPin } from 'lucide-react';

interface Site {
  id: number;
  name: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface Counter {
  id: number;
  name: string;
  number: number;
  is_active: boolean;
  site: Site;
  assigned_user?: User;
  tickets_today: number;
  tickets_total: number;
  average_service_time: number;
  last_activity_at?: string;
  created_at: string;
}

interface Props {
  counters: Counter[];
  sites: Site[];
}

const CountersIndex: React.FC<Props> = ({ counters, sites }) => {
  const activeCounters = counters.filter(counter => counter.is_active);
  const occupiedCounters = counters.filter(counter => counter.assigned_user);
  const totalTicketsToday = counters.reduce((sum, counter) => sum + (counter.tickets_today || 0), 0);
  const averageServiceTime = counters.length > 0 
    ? counters.reduce((sum, counter) => sum + (counter.average_service_time || 0), 0) / counters.length
    : 0;

  const getStatusBadge = (counter: Counter) => {
    if (!counter.is_active) {
      return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">Inactif</span>;
    }
    if (counter.assigned_user) {
      return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Occupé</span>;
    }
    return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">Libre</span>;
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
    if (ticketsCount >= 15) return 'text-red-600';
    if (ticketsCount >= 10) return 'text-orange-600';
    if (ticketsCount >= 5) return 'text-yellow-600';
    if (ticketsCount > 0) return 'text-green-600';
    return 'text-gray-600';
  };

  const formatLastActivity = (timestamp?: string) => {
    if (!timestamp) return 'Jamais';
    return new Date(timestamp).toLocaleString();
  };

  return (
    <>
      <Head title="Gestion des Guichets" />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Guichets</h1>
              <p className="text-gray-600 mt-2">Vue d'ensemble de tous les guichets de la plateforme</p>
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
                <CardTitle className="text-sm font-medium">Total Guichets</CardTitle>
                <Monitor className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{counters.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Guichets Actifs</CardTitle>
                <Activity className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{activeCounters.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Guichets Occupés</CardTitle>
                <UserCheck className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{occupiedCounters.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tickets Aujourd'hui</CardTitle>
                <Activity className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{totalTicketsToday}</div>
              </CardContent>
            </Card>
          </div>

          {/* Filtres par site */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin/counters"
                className="px-3 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm hover:bg-blue-200 transition-colors"
              >
                Tous les guichets
              </Link>
              {sites.map((site) => (
                <Link
                  key={site.id}
                  href={`/admin/counters?site=${site.id}`}
                  className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
                >
                  {site.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Liste des guichets */}
          <div className="space-y-6">
            {counters.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Monitor className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Aucun guichet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Les guichets sont créés et gérés au niveau de chaque site.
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
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {counters.map((counter) => (
                  <Card key={counter.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-lg font-semibold text-sm">
                              {counter.number}
                            </div>
                            <CardTitle className="text-xl">{counter.name}</CardTitle>
                            {getStatusBadge(counter)}
                          </div>
                          
                          <div className="space-y-1 text-sm text-gray-600">
                            <div className="flex items-center">
                              <MapPin className="h-4 w-4 mr-1" />
                              <span className="font-medium">Site:</span>
                              <span className="ml-2">{counter.site.name}</span>
                            </div>
                            
                            {counter.assigned_user && (
                              <div className="flex items-center">
                                <UserCheck className="h-4 w-4 mr-1" />
                                <span className="font-medium">Opérateur:</span>
                                <span className="ml-2">{counter.assigned_user.name}</span>
                              </div>
                            )}

                            <div className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              <span className="font-medium">Dernière activité:</span>
                              <span className="ml-2 text-xs">{formatLastActivity(counter.last_activity_at)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent>
                      {/* Statistiques du guichet */}
                      <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                        <div className="text-center">
                          <div className={`text-lg font-semibold ${getActivityColor(counter.tickets_today || 0)}`}>
                            {counter.tickets_today || 0}
                          </div>
                          <div className="text-xs text-gray-600">Aujourd'hui</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-semibold text-blue-600">
                            {counter.tickets_total || 0}
                          </div>
                          <div className="text-xs text-gray-600">Total</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-semibold text-orange-600">
                            {formatTime(counter.average_service_time || 0)}
                          </div>
                          <div className="text-xs text-gray-600">Temps moyen</div>
                        </div>
                      </div>

                      {/* État du guichet */}
                      <div className="flex justify-between items-center pt-3 border-t">
                        <Link
                          href={`/admin/sites/${counter.site.id}/counters`}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          Gérer dans le site →
                        </Link>
                        
                        <div className="text-xs text-gray-500">
                          #{counter.number} • Créé le {new Date(counter.created_at).toLocaleDateString()}
                        </div>
                      </div>

                      {counter.assigned_user && (
                        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <UserCheck className="h-4 w-4 text-green-600" />
                            <span className="text-sm text-green-800 font-medium">
                              En service avec {counter.assigned_user.name}
                            </span>
                          </div>
                        </div>
                      )}

                      {counter.is_active && !counter.assigned_user && (
                        <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-yellow-600" />
                            <span className="text-sm text-yellow-800 font-medium">
                              Disponible - En attente d'un opérateur
                            </span>
                          </div>
                        </div>
                      )}

                      {!counter.is_active && (
                        <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <Monitor className="h-4 w-4 text-gray-600" />
                            <span className="text-sm text-gray-800 font-medium">
                              Guichet désactivé
                            </span>
                          </div>
                        </div>
                      )}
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
                    💡 À propos de la gestion des guichets
                  </h4>
                  <p className="text-blue-800 text-sm">
                    Les guichets sont créés et configurés au niveau de chaque site. 
                    Cette page offre une vue d'ensemble de tous les guichets de la plateforme. 
                    Pour créer, modifier ou assigner des opérateurs aux guichets, rendez-vous dans la gestion du site correspondant.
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

export default CountersIndex;