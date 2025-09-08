import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Save, MapPin, Building2 } from 'lucide-react';

interface Organization {
  id: number;
  name: string;
}

interface Props {
  organizations: Organization[];
  selectedOrganizationId?: number;
}

const SiteCreate: React.FC<Props> = ({ organizations, selectedOrganizationId }) => {
  const { data, setData, post, processing, errors, isDirty } = useForm({
    organization_id: selectedOrganizationId || (organizations.length === 1 ? organizations[0].id : ''),
    name: '',
    description: '',
    is_active: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/admin/sites');
  };

  return (
    <>
      <Head title="Créer un site" />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Link
                href="/admin/sites"
                className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Retour
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Créer un site</h1>
                <p className="text-gray-600 mt-2">Ajouter un nouveau site à une organisation</p>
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
                  {organizations.length === 1 ? (
                    <div className="p-3 bg-gray-50 border rounded-lg">
                      <div className="flex items-center">
                        <Building2 className="h-5 w-5 text-gray-500 mr-2" />
                        <span className="font-medium">{organizations[0].name}</span>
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
                      <option value="">Sélectionner une organisation</option>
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
                  <p className="text-sm text-gray-500 mt-1">
                    Exemple: "Hôpital Central", "Clinique Nord", "Centre Médical Sud"
                  </p>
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
                  <p className="text-sm text-gray-500 mt-1">
                    Décrivez brièvement le site et sa fonction
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Configuration initiale</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Statut */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Site actif</h4>
                    <p className="text-sm text-gray-600">
                      Le site sera immédiatement opérationnel après la création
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

                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Prochaines étapes</h4>
                  <p className="text-sm text-blue-800 mb-2">
                    Après la création du site, vous pourrez configurer :
                  </p>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Services (Urologie, Cardiologie, etc.)</li>
                    <li>• Guichets (numérotation et affectation)</li>
                    <li>• Utilisateurs (opérateurs et administrateurs)</li>
                    <li>• Appareils (bornes tactiles et écrans d'affichage)</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-between items-center">
              <Link
                href="/admin/sites"
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </Link>
              
              <button
                type="submit"
                disabled={processing || !isDirty}
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Save className="h-5 w-5 mr-2" />
                {processing ? 'Création...' : 'Créer le site'}
              </button>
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

export default SiteCreate;