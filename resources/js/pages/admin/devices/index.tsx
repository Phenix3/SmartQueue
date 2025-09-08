import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Smartphone, Plus, Monitor, Settings, Eye, Edit, Power, QrCode, RotateCcw, Wifi, WifiOff, Clock } from 'lucide-react';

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
}

interface DeviceType {
  value: string;
  label: string;
}

interface Props {
  devices: Device[];
  sites: Site[];
  deviceTypes: DeviceType[];
}

const DevicesIndex: React.FC<Props> = ({ devices, sites, deviceTypes }) => {
  const activeDevices = devices.filter(device => device.is_active);
  const onlineDevices = devices.filter(device => device.status_color === 'green');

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

  const getDeviceTypeLabel = (type: string) => {
    const deviceType = deviceTypes.find(dt => dt.value === type);
    return deviceType?.label || type;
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
      <span className={`px-2 py-1 text-xs rounded-full ${statusClass}`}>
        {statusText}
      </span>
    );
  };

  const getStatusIcon = (device: Device) => {
    if (!device.is_active || device.status_color === 'red') {
      return <WifiOff className="h-4 w-4 text-red-500" />;
    }
    return <Wifi className="h-4 w-4 text-green-500" />;
  };

  return (
    <>
      <Head title="Gestion des Appareils" />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Appareils</h1>
              <p className="text-gray-600 mt-2">Gérer les appareils et leur configuration</p>
            </div>
            <Link
              href="/admin/devices/create"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Nouvel appareil
            </Link>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total appareils</CardTitle>
                <Smartphone className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{devices.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Appareils actifs</CardTitle>
                <Power className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{activeDevices.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">En ligne</CardTitle>
                <Wifi className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{onlineDevices.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sites couverts</CardTitle>
                <Monitor className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{sites.length}</div>
              </CardContent>
            </Card>
          </div>

          {/* Liste des appareils */}
          <div className="space-y-6">
            {devices.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Smartphone className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Aucun appareil
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Commencez par enregistrer votre premier appareil.
                  </p>
                  <Link
                    href="/admin/devices/create"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Créer un appareil
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {devices.map((device) => (
                  <Card key={device.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <div className="flex items-center space-x-2">
                              {getDeviceIcon(device.type)}
                              <CardTitle className="text-xl">{device.name}</CardTitle>
                            </div>
                            {getStatusBadge(device)}
                          </div>
                          <div className="space-y-1 text-sm text-gray-600">
                            <div className="flex items-center">
                              <span className="font-medium">Type:</span>
                              <span className="ml-2">{getDeviceTypeLabel(device.type)}</span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-medium">ID:</span>
                              <span className="ml-2 font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                                {device.identifier}
                              </span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-medium">Site:</span>
                              <span className="ml-2">{device.site.name}</span>
                            </div>
                            {device.location && (
                              <div className="flex items-center">
                                <span className="font-medium">Emplacement:</span>
                                <span className="ml-2">{device.location}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Link
                            href={`/admin/devices/${device.id}`}
                            className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                            title="Voir les détails"
                          >
                            <Eye className="h-5 w-5" />
                          </Link>
                          <Link
                            href={`/admin/devices/${device.id}/edit`}
                            className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                            title="Modifier"
                          >
                            <Edit className="h-5 w-5" />
                          </Link>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm mb-4">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(device)}
                          <span>
                            Dernière connexion: {device.last_seen_human}
                          </span>
                        </div>
                        {device.ip_address && (
                          <span className="text-gray-500 font-mono text-xs">
                            {device.ip_address}
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2 pt-4 border-t">
                        <button
                          onClick={() => {
                            // Handle QR code generation
                            fetch(`/admin/devices/${device.id}/qr`)
                              .then(response => response.json())
                              .then(data => {
                                // Show QR code in a modal or download
                                console.log('QR Code:', data.qr_data);
                              });
                          }}
                          className="flex items-center px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                        >
                          <QrCode className="h-3 w-3 mr-1" />
                          QR Code
                        </button>
                        
                        <form method="post" action={`/admin/devices/${device.id}/restart`} className="inline">
                          <button
                            type="submit"
                            className="flex items-center px-3 py-1 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200 transition-colors"
                          >
                            <RotateCcw className="h-3 w-3 mr-1" />
                            Redémarrer
                          </button>
                        </form>

                        <form method="put" action={`/admin/devices/${device.id}/toggle-status`} className="inline">
                          <button
                            type="submit"
                            className={`flex items-center px-3 py-1 text-xs rounded transition-colors ${
                              device.is_active
                                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                : 'bg-green-100 text-green-700 hover:bg-green-200'
                            }`}
                          >
                            <Power className="h-3 w-3 mr-1" />
                            {device.is_active ? 'Désactiver' : 'Activer'}
                          </button>
                        </form>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default DevicesIndex;