import React from 'react';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Building2, MapPin, Users, Monitor, Ticket, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface Stats {
  organizations: number;
  sites: number;
  active_sites: number;
  services: number;
  active_services: number;
  counters: number;
  users: number;
  devices: number;
  tickets_today: number;
  tickets_pending: number;
  tickets_completed_today: number;
}

interface SiteStats {
  id: number;
  name: string;
  organization: {
    name: string;
  };
  tickets_today: number;
  tickets_pending: number;
  average_wait_time: number;
  services: Array<{
    id: number;
    name: string;
  }>;
  counters: Array<{
    id: number;
    name: string;
  }>;
}

interface RecentTicket {
  id: number;
  number: string;
  status: string;
  created_at: string;
  service: {
    name: string;
    color: string;
  };
  site: {
    name: string;
  };
  counter?: {
    name: string;
  };
}

interface Props {
  stats: Stats;
  siteStats: SiteStats[];
  recentTickets: RecentTicket[];
}

const AdminDashboard: React.FC<Props> = ({ stats, siteStats, recentTickets }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'called':
        return 'text-blue-600 bg-blue-100';
      case 'in_service':
        return 'text-indigo-600 bg-indigo-100';
      case 'done':
        return 'text-green-600 bg-green-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'called':
        return 'Appelé';
      case 'in_service':
        return 'En service';
      case 'done':
        return 'Terminé';
      case 'cancelled':
        return 'Annulé';
      default:
        return status;
    }
  };

  return (
    <>
      <Head title="Administration - Tableau de bord" />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Tableau de bord - Administration</h1>
            <p className="text-gray-600 mt-2">Vue d'ensemble du système de gestion de files d'attente</p>
          </div>

          {/* Statistiques principales */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Organisations</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.organizations}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sites</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.sites}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.active_sites} actifs
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Utilisateurs</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.users}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Appareils</CardTitle>
                <Monitor className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.devices}</div>
              </CardContent>
            </Card>
          </div>

          {/* Statistiques des tickets */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tickets aujourd'hui</CardTitle>
                <Ticket className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.tickets_today}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">En attente</CardTitle>
                <Clock className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.tickets_pending}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Terminés aujourd'hui</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.tickets_completed_today}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Statistiques par site */}
            <Card>
              <CardHeader>
                <CardTitle>Activité par site</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {siteStats.map((site) => (
                    <div key={site.id} className="border-b pb-4 last:border-b-0">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-900">{site.name}</h4>
                          <p className="text-sm text-gray-500">{site.organization.name}</p>
                        </div>
                        <div className="text-right text-sm">
                          <span className="font-medium">{site.tickets_today} tickets</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">En attente:</span>
                          <span className="ml-2 font-medium text-yellow-600">{site.tickets_pending}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Services:</span>
                          <span className="ml-2 font-medium">{site.services.length}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Guichets:</span>
                          <span className="ml-2 font-medium">{site.counters.length}</span>
                        </div>
                      </div>
                      {site.average_wait_time > 0 && (
                        <div className="mt-2 text-sm">
                          <span className="text-gray-500">Temps d'attente moyen:</span>
                          <span className="ml-2 font-medium">{Math.round(site.average_wait_time)}min</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Activité récente */}
            <Card>
              <CardHeader>
                <CardTitle>Activité récente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentTickets.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Aucune activité récente</p>
                  ) : (
                    recentTickets.map((ticket) => (
                      <div key={ticket.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: ticket.service.color }}
                          />
                          <div>
                            <div className="font-medium">Ticket #{ticket.number}</div>
                            <div className="text-sm text-gray-500">
                              {ticket.service.name} - {ticket.site.name}
                            </div>
                            {ticket.counter && (
                              <div className="text-sm text-gray-500">
                                {ticket.counter.name}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(ticket.status)}`}>
                            {getStatusLabel(ticket.status)}
                          </span>
                          <div className="text-sm text-gray-500 mt-1">
                            {new Date(ticket.created_at).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Actions rapides */}
          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <a
                    href="/admin/organizations"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Building2 className="h-8 w-8 text-blue-600 mb-2" />
                    <h3 className="font-semibold">Organisations</h3>
                    <p className="text-sm text-gray-500">Gérer les organisations</p>
                  </a>
                  
                  <a
                    href="/admin/sites"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <MapPin className="h-8 w-8 text-green-600 mb-2" />
                    <h3 className="font-semibold">Sites</h3>
                    <p className="text-sm text-gray-500">Configurer les sites</p>
                  </a>
                  
                  <a
                    href="/admin/devices"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Monitor className="h-8 w-8 text-purple-600 mb-2" />
                    <h3 className="font-semibold">Appareils</h3>
                    <p className="text-sm text-gray-500">Bornes et écrans</p>
                  </a>
                  
                  <a
                    href="/admin/users"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Users className="h-8 w-8 text-orange-600 mb-2" />
                    <h3 className="font-semibold">Utilisateurs</h3>
                    <p className="text-sm text-gray-500">Opérateurs et admins</p>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;