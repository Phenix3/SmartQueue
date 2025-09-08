import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Save, Smartphone, Monitor, Settings, Building2 } from 'lucide-react';

interface Site {
  id: number;
  name: string;
}

interface DeviceType {
  value: string;
  label: string;
}

interface Props {
  sites: Site[];
  deviceTypes: DeviceType[];
}

const DeviceCreate: React.FC<Props> = ({ sites, deviceTypes }) => {
  const { data, setData, post, processing, errors } = useForm({
    site_id: '',
    name: '',
    type: '',
    identifier: '',
    location: '',
    is_active: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/admin/devices');
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'KIOSK':
        return <Smartphone className="h-5 w-5" />;
      case 'DISPLAY':
        return <Monitor className="h-5 w-5" />;
      case 'OPERATOR_TERMINAL':
        return <Settings className="h-5 w-5" />;
      default:
        return <Smartphone className="h-5 w-5" />;
    }
  };

  return (
    <>
      <Head title="Créer un Appareil" />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Link
                href="/admin/devices"
                className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Retour
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Créer un appareil</h1>
                <p className="text-gray-600 mt-2">Enregistrer un nouvel appareil dans le système</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Smartphone className="h-5 w-5 mr-2" />
                  Informations générales
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Site */}
                <div>
                  <label htmlFor="site_id" className="block text-sm font-medium text-gray-700 mb-2">
                    Site <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <select
                      id="site_id"
                      value={data.site_id}
                      onChange={(e) => setData('site_id', e.target.value)}
                      className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.site_id ? 'border-red-500' : 'border-gray-300'
                      }`}
                      required
                    >
                      <option value="">Sélectionner un site</option>
                      {sites.map((site) => (
                        <option key={site.id} value={site.id}>
                          {site.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.site_id && (
                    <p className="text-red-600 text-sm mt-1">{errors.site_id}</p>
                  )}
                </div>

                {/* Nom */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Nom de l'appareil <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Ex: Kiosk Accueil Principal"
                    required
                  />
                  {errors.name && (
                    <p className="text-red-600 text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                {/* Type */}
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
                    Type d'appareil <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-3">
                    {deviceTypes.map((deviceType) => (
                      <label
                        key={deviceType.value}
                        className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                          data.type === deviceType.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <input
                          type="radio"
                          name="type"
                          value={deviceType.value}
                          checked={data.type === deviceType.value}
                          onChange={(e) => setData('type', e.target.value)}
                          className="sr-only"
                        />
                        <div className="flex items-center space-x-3">
                          {getDeviceIcon(deviceType.value)}
                          <div>
                            <div className="font-medium text-gray-900">
                              {deviceType.label}
                            </div>
                            <div className="text-sm text-gray-600">
                              {deviceType.value === 'KIOSK' && 'Borne interactive pour la prise de tickets'}
                              {deviceType.value === 'DISPLAY' && 'Écran d\'affichage des informations de file'}
                              {deviceType.value === 'OPERATOR_TERMINAL' && 'Terminal pour les opérateurs'}
                            </div>
                          </div>
                        </div>
                        {data.type === deviceType.value && (
                          <div className="ml-auto">
                            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          </div>
                        )}
                      </label>
                    ))}
                  </div>
                  {errors.type && (
                    <p className="text-red-600 text-sm mt-1">{errors.type}</p>
                  )}
                </div>

                {/* Identifiant */}
                <div>
                  <label htmlFor="identifier" className="block text-sm font-medium text-gray-700 mb-2">
                    Identifiant unique
                  </label>
                  <input
                    type="text"
                    id="identifier"
                    value={data.identifier}
                    onChange={(e) => setData('identifier', e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono ${
                      errors.identifier ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Ex: KIOSK-001 (laisser vide pour génération automatique)"
                  />
                  {errors.identifier && (
                    <p className="text-red-600 text-sm mt-1">{errors.identifier}</p>
                  )}
                  <p className="text-sm text-gray-500 mt-1">
                    Si laissé vide, un identifiant sera généré automatiquement
                  </p>
                </div>

                {/* Emplacement */}
                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                    Emplacement
                  </label>
                  <input
                    type="text"
                    id="location"
                    value={data.location}
                    onChange={(e) => setData('location', e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.location ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Ex: Hall d'accueil, Salle d'attente..."
                  />
                  {errors.location && (
                    <p className="text-red-600 text-sm mt-1">{errors.location}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Configuration</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Statut actif */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Appareil actif</h4>
                    <p className="text-sm text-gray-600">
                      {data.is_active 
                        ? 'L\'appareil sera immédiatement opérationnel'
                        : 'L\'appareil sera créé mais désactivé'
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
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-between items-center">
              <Link
                href="/admin/devices"
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </Link>
              
              <button
                type="submit"
                disabled={processing}
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Save className="h-5 w-5 mr-2" />
                {processing ? 'Création...' : 'Créer l\'appareil'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default DeviceCreate;