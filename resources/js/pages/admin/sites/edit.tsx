import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Save, MapPin, Building2 } from 'lucide-react';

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
}

interface Props {
  site: Site;
  organizations: Organization[];
}

const SiteEdit: React.FC<Props> = ({ site, organizations }) => {
  const { data, setData, put, processing, errors, isDirty } = useForm({
    organization_id: site.organization.id,
    name: site.name || '',
    description: site.description || '',
    is_active: site.is_active,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    put(`/admin/sites/${site.id}`);
  };

  const hasData = site.services_count > 0 || site.counters_count > 0 || site.devices_count > 0 || site.users_count > 0;

  return (
    <>
      <Head title={`Modifier - ${site.name}`} />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Link
                href={`/admin/sites/${site.id}`}
                className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Retour
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Modifier le site</h1>
                <p className="text-gray-600 mt-2">{site.name}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  Informations générales
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Organisation */}
                <div>
                  <label htmlFor="organization_id" className="block text-sm font-medium text-gray-700 mb-2">
                    Organisation <span className="text-red-500">*</span>
                  </label>
                  {organizations.length === 1 || hasData ? (
                    <div className="p-3 bg-gray-50 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Building2 className="h-5 w-5 text-gray-500 mr-2" />
                          <span className="font-medium">{site.organization.name}</span>
                        </div>
                        {hasData && (
                          <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
                            Non modifiable - Site en cours d'utilisation
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <select
                      id="organization_id"
                      value={data.organization_id}
                      onChange={(e) => setData('organization_id', parseInt(e.target.value))}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.organization_id ? 'border-red-500' : 'border-gray-300'
                      }`}
                      required
                    >
                      {organizations.map((org) => (
                        <option key={org.id} value={org.id}>
                          {org.name}
                        </option>
                      ))}
                    </select>
                  )}
                  {errors.organization_id && (
                    <p className="text-red-600 text-sm mt-1">{errors.organization_id}</p>
                  )}
                  {hasData && (
                    <p className="text-sm text-gray-500 mt-1">
                      L'organisation ne peut pas être modifiée car le site contient déjà des données.
                    </p>
                  )}
                </div>

                {/* Nom */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Nom du site <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Nom du site"
                    required
                  />
                  {errors.name && (
                    <p className="text-red-600 text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    id="description"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    rows={3}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.description ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Description du site"
                  />
                  {errors.description && (
                    <p className="text-red-600 text-sm mt-1">{errors.description}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Statut */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Site actif</h4>
                    <p className="text-sm text-gray-600">
                      {data.is_active 
                        ? 'Le site est actuellement opérationnel'
                        : 'Le site est désactivé et inaccessible aux utilisateurs'
                      }
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.is_active}
                      onChange={(e) => setData('is_active', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {/* Informations sur les données existantes */}
                {hasData && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">Contenu du site</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="text-center">
                        <div className="font-semibold text-blue-800">{site.services_count}</div>
                        <div className="text-blue-600">Services</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-blue-800">{site.counters_count}</div>
                        <div className="text-blue-600">Guichets</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-blue-800">{site.devices_count}</div>
                        <div className="text-blue-600">Appareils</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-blue-800">{site.users_count}</div>
                        <div className="text-blue-600">Utilisateurs</div>
                      </div>
                    </div>
                  </div>
                )}

                {!data.is_active && hasData && (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h4 className="text-sm font-medium text-yellow-800">
                          Attention - Site désactivé
                        </h4>
                        <p className="text-sm text-yellow-700 mt-1">
                          Ce site contient des données mais est désactivé. Les utilisateurs ne pourront pas y accéder tant qu'il reste inactif.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-between items-center">
              <Link
                href={`/admin/sites/${site.id}`}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </Link>
              
              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={processing || !isDirty}
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Save className="h-5 w-5 mr-2" />
                  {processing ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </div>

            {/* Indicateur de changements non sauvegardés */}
            {isDirty && !processing && (
              <div className="fixed bottom-6 right-6 bg-orange-100 border border-orange-200 rounded-lg p-4 shadow-lg">
                <p className="text-sm text-orange-800">
                  💡 Vous avez des modifications non sauvegardées
                </p>
              </div>
            )}
          </form>
        </div>
      </div>
    </>
  );
};

export default SiteEdit;