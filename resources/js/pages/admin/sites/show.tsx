import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Edit, Settings, Plus, Activity, Users, Monitor, MapPin, Power, Copy, Trash2 } from 'lucide-react';

interface Organization {
  id: number;
  name: string;
}

interface Service {
  id: number;
  name: string;
  short_code: string;
  color: string;
  is_active: boolean;
  priority: number;
}

interface Counter {
  id: number;
  name: string;
  number: number;
  is_active: boolean;
}

interface Device {
  id: number;
  name: string;
  type: string;
  is_active: boolean;
  last_seen_at?: string;
  ip_address?: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  last_activity_at?: string;
}

interface Site {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  organization: Organization;
  services: Service[];
  counters: Counter[];
  devices: Device[];
  users: User[];
  created_at: string;
  settings?: Record<string, any>;
}

interface Stats {
  tickets_today: number;
  tickets_pending: number;
  tickets_completed_today: number;
  average_wait_time: number;
  peak_hour?: string;
  services_active: number;
  counters_active: number;
  devices_online: number;
  users_active: number;
}

interface Props {
  site: Site;
  stats?: Stats;
}

const SiteShow: React.FC<Props> = ({ site, stats }) => {
  // Valeurs par défaut pour les stats
  const defaultStats: Stats = {
    tickets_today: 0,
    tickets_pending: 0,
    tickets_completed_today: 0,
    average_wait_time: 0,
    services_active: site.services?.filter(s => s.is_active).length || 0,
    counters_active: site.counters?.filter(c => c.is_active).length || 0,
    devices_online: site.devices?.filter(d => d.is_active).length || 0,
    users_active: site.users?.filter(u => u.is_active).length || 0,
  };

  const siteStats = stats || defaultStats;
  const getRoleLabel = (role: string) => {
    const roles: Record<string, string> = {
      'ADMIN': 'Administrateur',
      'MANAGER': 'Gestionnaire', 
      'OPERATOR': 'Opérateur',
    };
    return roles[role] || role;
  };

  const getDeviceTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      'KIOSK': 'Borne tactile',
      'DISPLAY': 'Écran d\'affichage',
    };
    return types[type] || type;
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive 
      ? 'bg-green-100 text-green-800'
      : 'bg-gray-100 text-gray-800';
  };

  return (
    <>
      <Head title={`${site.name} - Site`} />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
                <div className="flex items-center space-x-3">
                  <h1 className="text-3xl font-bold text-gray-900">{site.name}</h1>
                  <span
                    className={`px-3 py-1 text-sm rounded-full ${getStatusColor(site.is_active)}`}
                  >
                    {site.is_active ? 'Actif' : 'Inactif'}
                  </span>
                </div>
                {site.description && (
                  <p className="text-gray-600 mt-2">{site.description}</p>
                )}
                <p className="text-sm text-gray-500 mt-1">
                  Organisation: {site.organization.name}
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Link
                href={`/admin/sites/${site.id}/edit`}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Edit className="h-5 w-5 mr-2" />
                Modifier
              </Link>
              <form method="put" action={`/admin/sites/${site.id}/toggle-status`} className="inline">
                <button
                  type="submit"
                  className={`inline-flex items-center px-4 py-2 rounded-lg transition-colors ${
                    site.is_active
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  <Power className="h-5 w-5 mr-2" />
                  {site.is_active ? 'Désactiver' : 'Activer'}
                </button>
              </form>
            </div>
          </div>

          {/* Statistiques du jour */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tickets aujourd'hui</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{siteStats.tickets_today}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">En attente</CardTitle>
                <Users className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{siteStats.tickets_pending}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Terminés aujourd'hui</CardTitle>
                <Activity className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{siteStats.tickets_completed_today}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Temps d'attente moyen</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {siteStats.average_wait_time > 0 ? `${Math.round(siteStats.average_wait_time)}min` : '--'}
                </div>
                {siteStats.peak_hour && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Pic: {siteStats.peak_hour}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Services */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center">
                    <Settings className="h-5 w-5 mr-2" />
                    Services ({site.services.length})
                  </CardTitle>
                  <Link
                    href={`/admin/sites/${site.id}/services`}
                    className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Gérer
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {site.services.length === 0 ? (
                  <div className="text-center py-8">
                    <Settings className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Aucun service configuré</p>
                    <Link
                      href={`/admin/sites/${site.id}/services`}
                      className="text-blue-600 hover:text-blue-800 text-sm mt-2 inline-block"
                    >
                      Ajouter le premier service
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {site.services.map((service) => (
                      <div key={service.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: service.color }}
                          />
                          <div>
                            <div className="font-medium">{service.name}</div>
                            <div className="text-sm text-gray-500">Code: {service.short_code}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-500">#{service.priority}</span>
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${getStatusColor(service.is_active)}`}
                          >
                            {service.is_active ? 'Actif' : 'Inactif'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Guichets */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center">
                    <Monitor className="h-5 w-5 mr-2" />
                    Guichets ({site.counters.length})
                  </CardTitle>
                  <Link
                    href={`/admin/sites/${site.id}/counters`}
                    className="inline-flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Gérer
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {site.counters.length === 0 ? (
                  <div className="text-center py-8">
                    <Monitor className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Aucun guichet configuré</p>
                    <Link
                      href={`/admin/sites/${site.id}/counters`}
                      className="text-green-600 hover:text-green-800 text-sm mt-2 inline-block"
                    >
                      Ajouter le premier guichet
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {site.counters.map((counter) => (
                      <div key={counter.id} className="p-3 border rounded-lg text-center">
                        <div className="font-medium">{counter.name}</div>
                        <div className="text-2xl font-bold text-blue-600 my-1">#{counter.number}</div>
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${getStatusColor(counter.is_active)}`}
                        >
                          {counter.is_active ? 'Actif' : 'Inactif'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Appareils */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center">
                    <Monitor className="h-5 w-5 mr-2" />
                    Appareils ({site.devices.length})
                  </CardTitle>
                  <Link
                    href="/admin/devices/create"
                    className="inline-flex items-center px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Ajouter
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {site.devices.length === 0 ? (
                  <div className="text-center py-8">
                    <Monitor className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Aucun appareil configuré</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {site.devices.map((device) => (
                      <div key={device.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{device.name}</div>
                          <div className="text-sm text-gray-500">
                            {getDeviceTypeLabel(device.type)}
                            {device.ip_address && ` • ${device.ip_address}`}
                          </div>
                        </div>
                        <div className="text-right">
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${getStatusColor(device.is_active)}`}
                          >
                            {device.is_active ? 'En ligne' : 'Hors ligne'}
                          </span>
                          {device.last_seen_at && (
                            <div className="text-xs text-gray-500 mt-1">
                              Vu: {new Date(device.last_seen_at).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Utilisateurs */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center">
                    <Users className="h-5 w-5 mr-2" />
                    Utilisateurs ({site.users.length})
                  </CardTitle>
                  <Link
                    href="/admin/users/create"
                    className="inline-flex items-center px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Ajouter
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {site.users.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Aucun utilisateur assigné</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {site.users.map((user) => (
                      <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-sm text-gray-500">
                            {user.email} • {getRoleLabel(user.role)}
                          </div>
                        </div>
                        <div className="text-right">
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${getStatusColor(user.is_active)}`}
                          >
                            {user.is_active ? 'Actif' : 'Inactif'}
                          </span>
                          {user.last_activity_at && (
                            <div className="text-xs text-gray-500 mt-1">
                              Activité: {new Date(user.last_activity_at).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Actions rapides */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link
                  href={`/kiosk/${site.id}`}
                  className="p-4 border rounded-lg text-center hover:bg-gray-50 transition-colors"
                  target="_blank"
                >
                  <Monitor className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="font-medium">Interface Borne</h3>
                  <p className="text-sm text-gray-600">Voir comme une borne</p>
                </Link>
                
                <Link
                  href={`/operator/${site.id}`}
                  className="p-4 border rounded-lg text-center hover:bg-gray-50 transition-colors"
                  target="_blank"
                >
                  <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <h3 className="font-medium">Interface Opérateur</h3>
                  <p className="text-sm text-gray-600">Gérer la file d'attente</p>
                </Link>
                
                <Link
                  href={`/display/${site.id}`}
                  className="p-4 border rounded-lg text-center hover:bg-gray-50 transition-colors"
                  target="_blank"
                >
                  <Activity className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="font-medium">Écran d'affichage</h3>
                  <p className="text-sm text-gray-600">Voir l'affichage public</p>
                </Link>
                
                <form method="post" action={`/admin/sites/${site.id}/duplicate`} className="inline">
                  <button
                    type="submit"
                    className="w-full p-4 border rounded-lg text-center hover:bg-gray-50 transition-colors"
                  >
                    <Copy className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                    <h3 className="font-medium">Dupliquer le site</h3>
                    <p className="text-sm text-gray-600">Créer une copie</p>
                  </button>
                </form>
              </div>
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
                  <h4 className="font-medium text-gray-900">Supprimer le site</h4>
                  <p className="text-sm text-gray-600">
                    Cette action est irréversible. Tous les services, tickets et données associées seront supprimés définitivement.
                  </p>
                </div>
                <button
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                  disabled={site.is_active}
                  title={site.is_active ? 'Désactivez le site avant de le supprimer' : ''}
                >
                  Supprimer
                </button>
              </div>
              {site.is_active && (
                <p className="text-sm text-red-600 mt-2">
                  Vous devez d'abord désactiver le site avant de pouvoir le supprimer.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default SiteShow;