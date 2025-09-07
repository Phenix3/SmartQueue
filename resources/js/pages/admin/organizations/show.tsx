import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Settings, Plus, MapPin, Users, Monitor, Activity, Edit, Trash2 } from 'lucide-react';

interface Site {
  id: number;
  name: string;
  is_active: boolean;
  services: Array<{
    id: number;
    name: string;
  }>;
  counters: Array<{
    id: number;
    name: string;
  }>;
  devices: Array<{
    id: number;
    name: string;
    type: string;
  }>;
  users: Array<{
    id: number;
    name: string;
  }>;
}

interface Organization {
  id: number;
  name: string;
  description?: string;
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  sites: Site[];
  created_at: string;
}

interface Stats {
  total_sites: number;
  active_sites: number;
  total_services: number;
  total_counters: number;
  total_devices: number;
  total_users: number;
}

interface Props {
  organization: Organization;
  stats: Stats;
}

const OrganizationShow: React.FC<Props> = ({ organization, stats }) => {
  return (
    <>
      <Head title={`${organization.name} - Organisation`} />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Link
                href="/admin/organizations"
                className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Retour
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{organization.name}</h1>
                {organization.description && (
                  <p className="text-gray-600 mt-2">{organization.description}</p>
                )}
              </div>
            </div>
            <div className="flex space-x-3">
              <Link
                href={`/admin/organizations/${organization.id}/settings`}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Settings className="h-5 w-5 mr-2" />
                Paramètres
              </Link>
              <Link
                href={`/admin/organizations/${organization.id}/edit`}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit className="h-5 w-5 mr-2" />
                Modifier
              </Link>
            </div>
          </div>

          {/* Informations de contact */}
          {(organization.contact_email || organization.contact_phone || organization.address) && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Informations de contact</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {organization.contact_email && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Email</h4>
                      <a href={`mailto:${organization.contact_email}`} className="text-blue-600 hover:text-blue-800">
                        {organization.contact_email}
                      </a>
                    </div>
                  )}
                  {organization.contact_phone && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Téléphone</h4>
                      <a href={`tel:${organization.contact_phone}`} className="text-blue-600 hover:text-blue-800">
                        {organization.contact_phone}
                      </a>
                    </div>
                  )}
                  {organization.address && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Adresse</h4>
                      <p className="text-gray-600">{organization.address}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sites</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total_sites}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.active_sites} actifs
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Services</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total_services}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Guichets</CardTitle>
                <Monitor className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total_counters}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Appareils</CardTitle>
                <Monitor className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total_devices}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Utilisateurs</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total_users}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Créée le</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-semibold">
                  {new Date(organization.created_at).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Liste des sites */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Sites ({organization.sites.length})</CardTitle>
                <Link
                  href={`/admin/sites/create?organization_id=${organization.id}`}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Nouveau site
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {organization.sites.length === 0 ? (
                <div className="text-center py-12">
                  <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun site</h3>
                  <p className="text-gray-600 mb-4">
                    Cette organisation n'a pas encore de sites configurés.
                  </p>
                  <Link
                    href={`/admin/sites/create?organization_id=${organization.id}`}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Créer le premier site
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {organization.sites.map((site) => (
                    <div key={site.id} className="border rounded-lg p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h3 className="text-xl font-semibold text-gray-900">{site.name}</h3>
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${
                                site.is_active
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {site.is_active ? 'Actif' : 'Inactif'}
                            </span>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Link
                            href={`/admin/sites/${site.id}`}
                            className="text-gray-600 hover:text-blue-600 transition-colors"
                            title="Voir les détails"
                          >
                            <Activity className="h-5 w-5" />
                          </Link>
                          <Link
                            href={`/admin/sites/${site.id}/edit`}
                            className="text-gray-600 hover:text-blue-600 transition-colors"
                            title="Modifier"
                          >
                            <Edit className="h-5 w-5" />
                          </Link>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
                        <div>
                          <span className="text-gray-500">Services:</span>
                          <span className="ml-2 font-semibold">{site.services.length}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Guichets:</span>
                          <span className="ml-2 font-semibold">{site.counters.length}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Appareils:</span>
                          <span className="ml-2 font-semibold">{site.devices.length}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Utilisateurs:</span>
                          <span className="ml-2 font-semibold">{site.users.length}</span>
                        </div>
                      </div>

                      {site.services.length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-medium text-gray-900 mb-2">Services disponibles</h4>
                          <div className="flex flex-wrap gap-2">
                            {site.services.map((service) => (
                              <span
                                key={service.id}
                                className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                              >
                                {service.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Zone de danger */}
          <Card className="mt-8 border-red-200">
            <CardHeader>
              <CardTitle className="text-red-600 flex items-center">
                <Trash2 className="h-5 w-5 mr-2" />
                Zone de danger
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-medium text-gray-900">Supprimer l'organisation</h4>
                  <p className="text-sm text-gray-600">
                    Cette action est irréversible. Tous les sites, services, tickets et données associées seront supprimés définitivement.
                  </p>
                </div>
                <button
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                  disabled={stats.active_sites > 0}
                  title={stats.active_sites > 0 ? 'Désactivez tous les sites avant de supprimer l\'organisation' : ''}
                >
                  Supprimer
                </button>
              </div>
              {stats.active_sites > 0 && (
                <p className="text-sm text-red-600 mt-2">
                  Vous devez d'abord désactiver tous les sites actifs avant de pouvoir supprimer cette organisation.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default OrganizationShow;