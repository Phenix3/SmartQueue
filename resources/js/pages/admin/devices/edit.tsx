import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Save, Smartphone, Monitor, Settings, Building2 } from 'lucide-react';

interface Site {
  id: number;
  name: string;
}

interface Device {
  id: number;
  name: string;
  type: 'KIOSK' | 'DISPLAY' | 'OPERATOR_TERMINAL';
  identifier: string;
  location?: string;
  is_active: boolean;
  site: Site;
}

interface DeviceType {
  value: string;
  label: string;
}

interface Props {
  device: Device;
  sites: Site[];
  deviceTypes: DeviceType[];
}

const DeviceEdit: React.FC<Props> = ({ device, sites, deviceTypes }) => {
  const { data, setData, put, processing, errors, isDirty } = useForm({
    site_id: device.site.id,
    name: device.name || '',
    type: device.type || '',
    identifier: device.identifier || '',
    location: device.location || '',
    is_active: device.is_active,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    put(`/admin/devices/${device.id}`);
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
      <Head title={`Modifier - ${device.name}`} />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Link
                href={`/admin/devices/${device.id}`}
                className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Retour
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Modifier l'appareil</h1>
                <p className="text-gray-600 mt-2">{device.name}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  {getDeviceIcon(device.type)}
                  <span className="ml-2">Informations générales</span>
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
                      onChange={(e) => setData('site_id', parseInt(e.target.value))}
                      className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.site_id ? 'border-red-500' : 'border-gray-300'
                      }`}
                      required
                    >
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
                    placeholder="Nom de l'appareil"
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
                    Identifiant unique <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="identifier"
                    value={data.identifier}
                    onChange={(e) => setData('identifier', e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono ${
                      errors.identifier ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Identifiant unique"
                    required
                  />
                  {errors.identifier && (
                    <p className="text-red-600 text-sm mt-1">{errors.identifier}</p>
                  )}
                  <p className="text-sm text-gray-500 mt-1">
                    Cet identifiant doit être unique dans tout le système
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
                    placeholder="Emplacement de l'appareil"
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
                        ? 'L\'appareil est actuellement opérationnel'
                        : 'L\'appareil est désactivé et inaccessible'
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

                {!data.is_active && (
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h4 className="text-sm font-medium text-yellow-800">
                          Attention - Appareil désactivé
                        </h4>
                        <p className="text-sm text-yellow-700 mt-1">
                          Cet appareil ne sera pas accessible aux utilisateurs tant qu'il reste inactif.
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
                href={`/admin/devices/${device.id}`}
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

export default DeviceEdit;