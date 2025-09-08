import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { MapPin, Plus, Building2, Users, Activity, Eye, Edit, Settings, Copy, Power } from 'lucide-react';

interface Organization {
  id: number;
  name: string;
}

interface Site {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  organization: Organization;
  services_count: number;
  counters_count: number;
  devices_count: number;
  users_count: number;
  tickets_today: number;
  tickets_pending: number;
  created_at: string;
  last_activity?: string;
}

interface Props {
  sites: Site[];
  organizations?: Organization[];
}

const SitesIndex: React.FC<Props> = ({ sites, organizations = [] }) => {
  const activeSites = sites.filter(site => site.is_active);
  const inactiveSites = sites.filter(site => !site.is_active);

  const getStatusColor = (isActive: boolean) => {
    return isActive 
      ? 'bg-green-100 text-green-800'
      : 'bg-gray-100 text-gray-800';
  };

  const getActivityColor = (ticketsToday: number) => {
    if (ticketsToday === 0) return 'text-gray-500';
    if (ticketsToday < 10) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <>
      <Head title="Gestion des Sites" />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Sites</h1>
              <p className="text-gray-600 mt-2">Gérer les sites et leurs configurations</p>
            </div>
            <Link
              href="/admin/sites/create"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Nouveau site
            </Link>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total sites</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{sites.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sites actifs</CardTitle>
                <Power className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{activeSites.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tickets aujourd'hui</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {sites.reduce((sum, site) => sum + (site.tickets_today || 0), 0)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">En attente</CardTitle>
                <Users className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {sites.reduce((sum, site) => sum + (site.tickets_pending || 0), 0)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filtres par organisation */}
          {organizations.length > 1 && (
            <div className="mb-6">
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/admin/sites"
                  className="px-3 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm hover:bg-blue-200 transition-colors"
                >
                  Tous les sites
                </Link>
                {organizations.map((org) => (
                  <Link
                    key={org.id}
                    href={`/admin/sites?organization=${org.id}`}
                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
                  >
                    {org.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Liste des sites */}
          <div className="space-y-6">
            {sites.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Aucun site
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Commencez par créer votre premier site.
                  </p>
                  <Link
                    href="/admin/sites/create"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Créer un site
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {sites.map((site) => (
                  <Card key={site.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <CardTitle className="text-xl">{site.name}</CardTitle>
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${getStatusColor(site.is_active)}`}
                            >
                              {site.is_active ? 'Actif' : 'Inactif'}
                            </span>
                          </div>
                          {site.description && (
                            <p className="text-gray-600 mb-2">{site.description}</p>
                          )}
                          <div className="flex items-center text-sm text-gray-500">
                            <Building2 className="h-4 w-4 mr-1" />
                            {site.organization.name}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Link
                            href={`/admin/sites/${site.id}`}
                            className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                            title="Voir les détails"
                          >
                            <Eye className="h-5 w-5" />
                          </Link>
                          <Link
                            href={`/admin/sites/${site.id}/edit`}
                            className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                            title="Modifier"
                          >
                            <Edit className="h-5 w-5" />
                          </Link>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                        <div className="text-center">
                          <div className="font-semibold text-lg text-blue-600">{site.services_count}</div>
                          <div className="text-gray-500">Services</div>
                        </div>
                        <div className="text-center">
                          <div className="font-semibold text-lg text-green-600">{site.counters_count}</div>
                          <div className="text-gray-500">Guichets</div>
                        </div>
                        <div className="text-center">
                          <div className="font-semibold text-lg text-purple-600">{site.devices_count}</div>
                          <div className="text-gray-500">Appareils</div>
                        </div>
                        <div className="text-center">
                          <div className="font-semibold text-lg text-orange-600">{site.users_count}</div>
                          <div className="text-gray-500">Utilisateurs</div>
                        </div>
                      </div>

                      <div className="border-t pt-4">
                        <div className="flex justify-between items-center text-sm">
                          <div>
                            <span className="text-gray-500">Tickets aujourd'hui:</span>
                            <span className={`ml-2 font-semibold ${getActivityColor(site.tickets_today || 0)}`}>
                              {site.tickets_today || 0}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500">En attente:</span>
                            <span className="ml-2 font-semibold text-yellow-600">
                              {site.tickets_pending || 0}
                            </span>
                          </div>
                        </div>
                        {site.last_activity && (
                          <div className="text-xs text-gray-500 mt-2">
                            Dernière activité: {site.last_activity}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
                        <Link
                          href={`/admin/sites/${site.id}/services`}
                          className="flex items-center px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                        >
                          <Settings className="h-3 w-3 mr-1" />
                          Services
                        </Link>
                        <Link
                          href={`/admin/sites/${site.id}/counters`}
                          className="flex items-center px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                        >
                          <Settings className="h-3 w-3 mr-1" />
                          Guichets
                        </Link>
                        <form method="post" action={`/admin/sites/${site.id}/duplicate`} className="inline">
                          <button
                            type="submit"
                            className="flex items-center px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                          >
                            <Copy className="h-3 w-3 mr-1" />
                            Dupliquer
                          </button>
                        </form>
                        <form method="put" action={`/admin/sites/${site.id}/toggle-status`} className="inline">
                          <button
                            type="submit"
                            className={`flex items-center px-3 py-1 text-xs rounded transition-colors ${
                              site.is_active
                                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                : 'bg-green-100 text-green-700 hover:bg-green-200'
                            }`}
                          >
                            <Power className="h-3 w-3 mr-1" />
                            {site.is_active ? 'Désactiver' : 'Activer'}
                          </button>
                        </form>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Sites inactifs */}
          {inactiveSites.length > 0 && (
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="text-red-600">Sites inactifs ({inactiveSites.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {inactiveSites.map((site) => (
                    <div key={site.id} className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-gray-900">{site.name}</h4>
                          <p className="text-sm text-gray-600">{site.organization.name}</p>
                        </div>
                        <Link
                          href={`/admin/sites/${site.id}`}
                          className="text-gray-600 hover:text-blue-600 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        Créé le {new Date(site.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
};

export default SitesIndex;