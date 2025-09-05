import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Building2, Plus, MapPin, Users, Settings, Eye } from 'lucide-react';

interface Organization {
  id: number;
  name: string;
  description?: string;
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  sites_count: number;
  active_sites_count: number;
  sites: Array<{
    id: number;
    name: string;
    is_active: boolean;
  }>;
  created_at: string;
  settings?: Record<string, any>;
}

interface Props {
  organizations: Organization[];
}

const OrganizationsIndex: React.FC<Props> = ({ organizations }) => {
  return (
    <>
      <Head title="Gestion des Organisations" />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Organisations</h1>
              <p className="text-gray-600 mt-2">Gérer les organisations du système</p>
            </div>
            <Link
              href="/admin/organizations/create"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Nouvelle organisation
            </Link>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total organisations</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{organizations.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total sites</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {organizations.reduce((sum, org) => sum + org.sites_count, 0)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sites actifs</CardTitle>
                <MapPin className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {organizations.reduce((sum, org) => sum + org.active_sites_count, 0)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Liste des organisations */}
          <div className="space-y-6">
            {organizations.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Aucune organisation
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Commencez par créer votre première organisation.
                  </p>
                  <Link
                    href="/admin/organizations/create"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Créer une organisation
                  </Link>
                </CardContent>
              </Card>
            ) : (
              organizations.map((organization) => (
                <Card key={organization.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{organization.name}</CardTitle>
                        {organization.description && (
                          <p className="text-gray-600 mb-2">{organization.description}</p>
                        )}
                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                          {organization.contact_email && (
                            <span>📧 {organization.contact_email}</span>
                          )}
                          {organization.contact_phone && (
                            <span>📞 {organization.contact_phone}</span>
                          )}
                          {organization.address && (
                            <span>📍 {organization.address}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Link
                          href={`/admin/organizations/${organization.id}`}
                          className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                          title="Voir les détails"
                        >
                          <Eye className="h-5 w-5" />
                        </Link>
                        <Link
                          href={`/admin/organizations/${organization.id}/settings`}
                          className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                          title="Paramètres"
                        >
                          <Settings className="h-5 w-5" />
                        </Link>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Statistiques */}
                      <div className="space-y-2">
                        <div className="flex items-center text-sm">
                          <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-gray-600">Sites:</span>
                          <span className="ml-2 font-semibold">{organization.sites_count}</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <MapPin className="h-4 w-4 text-green-400 mr-2" />
                          <span className="text-gray-600">Sites actifs:</span>
                          <span className="ml-2 font-semibold text-green-600">
                            {organization.active_sites_count}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500">
                          Créée le {new Date(organization.created_at).toLocaleDateString()}
                        </div>
                      </div>

                      {/* Sites */}
                      <div className="md:col-span-2">
                        <h4 className="font-medium text-gray-900 mb-3">Sites associés</h4>
                        {organization.sites.length === 0 ? (
                          <p className="text-sm text-gray-500 italic">Aucun site configuré</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {organization.sites.map((site) => (
                              <Link
                                key={site.id}
                                href={`/admin/sites/${site.id}`}
                                className="flex items-center justify-between p-2 border rounded hover:bg-gray-50 transition-colors"
                              >
                                <span className="font-medium">{site.name}</span>
                                <span
                                  className={`px-2 py-1 text-xs rounded-full ${\n                                    site.is_active\n                                      ? 'bg-green-100 text-green-800'\n                                      : 'bg-gray-100 text-gray-800'\n                                  }`}
                                >\n                                  {site.is_active ? 'Actif' : 'Inactif'}\n                                </span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end space-x-2 mt-6 pt-4 border-t">
                      <Link
                        href={`/admin/organizations/${organization.id}/edit`}
                        className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Modifier
                      </Link>
                      <Link
                        href={`/admin/sites/create?organization_id=${organization.id}`}
                        className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Ajouter un site
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default OrganizationsIndex;