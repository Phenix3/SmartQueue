import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Edit, Settings, Smartphone, Monitor, MapPin, Clock, Wifi, WifiOff, Power, QrCode, RotateCcw, Activity } from 'lucide-react';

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
  last_seen_at?: string;
  last_seen_human: string;
  ip_address?: string;
  site: Site;
  status_color: 'green' | 'yellow' | 'red' | 'gray';
  settings?: Record<string, any>;
  token: string;
}

interface ConnectionHistory {
  connected_at: string;
  disconnected_at: string;
  duration: number;
  ip_address: string;
}

interface Props {
  device: Device;
  connectionHistory: ConnectionHistory[];
}

const DeviceShow: React.FC<Props> = ({ device, connectionHistory }) => {
  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'KIOSK':
        return <Smartphone className="h-6 w-6" />;
      case 'DISPLAY':
        return <Monitor className="h-6 w-6" />;
      case 'OPERATOR_TERMINAL':
        return <Settings className="h-6 w-6" />;
      default:
        return <Smartphone className="h-6 w-6" />;
    }
  };

  const getDeviceTypeLabel = (type: string) => {
    switch (type) {
      case 'KIOSK':
        return 'Borne Interactive (Kiosk)';
      case 'DISPLAY':
        return "Écran d'Affichage";
      case 'OPERATOR_TERMINAL':
        return 'Terminal Opérateur';
      default:
        return type;
    }
  };

  const getStatusBadge = (device: Device) => {
    let statusText = '';
    let statusClass = '';

    if (!device.is_active) {
      statusText = 'Inactif';
      statusClass = 'bg-gray-100 text-gray-800';
    } else {
      switch (device.status_color) {
        case 'green':
          statusText = 'En ligne';
          statusClass = 'bg-green-100 text-green-800';
          break;
        case 'yellow':
          statusText = 'Avertissement';
          statusClass = 'bg-yellow-100 text-yellow-800';
          break;
        case 'red':
          statusText = 'Hors ligne';
          statusClass = 'bg-red-100 text-red-800';
          break;
        default:
          statusText = 'Inconnu';
          statusClass = 'bg-gray-100 text-gray-800';
      }
    }

    return (
      <span className={`px-3 py-1 text-sm rounded-full ${statusClass}`}>
        {statusText}
      </span>
    );
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}min`;
    }
    return `${mins}min`;
  };

  return (
    <>
      <Head title={`Appareil - ${device.name}`} />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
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
              <div className="flex items-center space-x-4">
                {getDeviceIcon(device.type)}
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{device.name}</h1>
                  <p className="text-gray-600 mt-1">{getDeviceTypeLabel(device.type)}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {getStatusBadge(device)}
              <Link
                href={`/admin/devices/${device.id}/edit`}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit className="h-5 w-5 mr-2" />
                Modifier
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Informations générales */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Settings className="h-5 w-5 mr-2" />
                    Informations générales
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Nom</label>
                      <p className="text-gray-900">{device.name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Type</label>
                      <p className="text-gray-900">{getDeviceTypeLabel(device.type)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Identifiant</label>
                      <p className="text-gray-900 font-mono text-sm bg-gray-100 px-2 py-1 rounded inline-block">
                        {device.identifier}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Site</label>
                      <p className="text-gray-900">{device.site.name}</p>
                    </div>
                    {device.location && (
                      <div className="col-span-2">
                        <label className="text-sm font-medium text-gray-700">Emplacement</label>
                        <p className="text-gray-900 flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {device.location}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    État de connexion
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Statut</label>
                      <div className="flex items-center space-x-2">
                        {device.is_active && device.status_color === 'green' ? (
                          <Wifi className="h-4 w-4 text-green-500" />
                        ) : (
                          <WifiOff className="h-4 w-4 text-red-500" />
                        )}
                        <span className="text-gray-900">
                          {device.is_active && device.status_color === 'green' ? 'En ligne' : 'Hors ligne'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Dernière activité</label>
                      <p className="text-gray-900 flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {device.last_seen_human}
                      </p>
                    </div>
                    {device.ip_address && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Adresse IP</label>
                        <p className="text-gray-900 font-mono text-sm">{device.ip_address}</p>
                      </div>
                    )}
                    <div>
                      <label className="text-sm font-medium text-gray-700">Token</label>
                      <p className="text-gray-900 font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                        {device.token.substring(0, 20)}...
                      </p>
                    </div>
                  </div>

                  {/* Configuration technique */}
                  {device.settings && Object.keys(device.settings).length > 0 && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Configuration</label>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <pre className="text-xs text-gray-600 whitespace-pre-wrap">
                          {JSON.stringify(device.settings, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Historique des connexions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Clock className="h-5 w-5 mr-2" />
                    Historique des connexions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {connectionHistory.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">
                      Aucun historique de connexion disponible
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {connectionHistory.map((session, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <label className="font-medium text-gray-700">Connexion</label>
                              <p className="text-gray-900">
                                {new Date(session.connected_at).toLocaleString()}
                              </p>
                            </div>
                            <div>
                              <label className="font-medium text-gray-700">Déconnexion</label>
                              <p className="text-gray-900">
                                {new Date(session.disconnected_at).toLocaleString()}
                              </p>
                            </div>
                            <div>
                              <label className="font-medium text-gray-700">Durée</label>
                              <p className="text-gray-900">{formatDuration(session.duration)}</p>
                            </div>
                            <div>
                              <label className="font-medium text-gray-700">IP</label>
                              <p className="text-gray-900 font-mono text-xs">{session.ip_address}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Actions et liens rapides */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Actions rapides</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <button
                    onClick={() => {
                      fetch(`/admin/devices/${device.id}/qr`)
                        .then(response => response.json())
                        .then(data => {
                          window.open(data.url, '_blank');
                        });
                    }}
                    className="w-full flex items-center justify-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    <QrCode className="h-4 w-4 mr-2" />
                    Générer QR Code
                  </button>

                  <form method="post" action={`/admin/devices/${device.id}/restart`} className="w-full">
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center px-4 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-colors"
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Redémarrer l'appareil
                    </button>
                  </form>

                  <form method="put" action={`/admin/devices/${device.id}/toggle-status`} className="w-full">
                    <button
                      type="submit"
                      className={`w-full flex items-center justify-center px-4 py-2 rounded-lg transition-colors ${
                        device.is_active
                          ? 'bg-red-100 text-red-700 hover:bg-red-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      <Power className="h-4 w-4 mr-2" />
                      {device.is_active ? 'Désactiver' : 'Activer'}
                    </button>
                  </form>
                </CardContent>
              </Card>

              {/* Liens rapides */}
              <Card>
                <CardHeader>
                  <CardTitle>Liens rapides</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link
                    href={`/admin/sites/${device.site.id}`}
                    className="w-full flex items-center justify-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <MapPin className="h-4 w-4 mr-2" />
                    Voir le site
                  </Link>

                  {device.type === 'KIOSK' && (
                    <a
                      href={`/kiosk/${device.site.id}?device=${device.identifier}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                    >
                      <Smartphone className="h-4 w-4 mr-2" />
                      Interface Kiosk
                    </a>
                  )}

                  {device.type === 'DISPLAY' && (
                    <a
                      href={`/display/${device.site.id}?device=${device.identifier}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
                    >
                      <Monitor className="h-4 w-4 mr-2" />
                      Interface Affichage
                    </a>
                  )}

                  {device.type === 'OPERATOR_TERMINAL' && (
                    <a
                      href={`/operator/${device.site.id}?device=${device.identifier}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Interface Opérateur
                    </a>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DeviceShow;