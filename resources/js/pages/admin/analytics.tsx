import React from 'react';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { BarChart3, TrendingUp, Users, Clock, Activity, Calendar, Target, Award } from 'lucide-react';

interface AnalyticsData {
  period: string;
  tickets_total: number;
  tickets_completed: number;
  tickets_pending: number;
  average_wait_time: number;
  busiest_hour: string;
  busiest_service: string;
  completion_rate: number;
  user_satisfaction: number;
}

interface SiteAnalytics {
  site_id: number;
  site_name: string;
  data: AnalyticsData;
}

interface ServiceAnalytics {
  service_id: number;
  service_name: string;
  tickets_count: number;
  average_wait: number;
  satisfaction_rate: number;
}

interface Props {
  analytics: AnalyticsData;
  sites: SiteAnalytics[];
  services: ServiceAnalytics[];
  period: string;
}

const Analytics: React.FC<Props> = ({ analytics, sites, services, period }) => {
  const formatTime = (minutes: number) => {
    if (minutes < 60) {
      return `${Math.round(minutes)} min`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}min`;
  };

  const getPerformanceColor = (rate: number) => {
    if (rate >= 90) return 'text-green-600';
    if (rate >= 75) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <>
      <Head title="Analytics" />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Analytics & Rapports</h1>
            <p className="text-gray-600 mt-2">
              Analyse des performances sur {period === 'today' ? 'aujourd\'hui' : `les derniers ${period} jours`}
            </p>
          </div>

          {/* Métriques globales */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
                <Activity className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{analytics.tickets_total}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {analytics.tickets_completed} complétés
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Taux de Completion</CardTitle>
                <Target className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${getPerformanceColor(analytics.completion_rate)}`}>
                  {analytics.completion_rate.toFixed(1)}%
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Temps d'Attente Moyen</CardTitle>
                <Clock className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {formatTime(analytics.average_wait_time)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Satisfaction</CardTitle>
                <Award className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${getPerformanceColor(analytics.user_satisfaction)}`}>
                  {analytics.user_satisfaction.toFixed(1)}%
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Performance par site */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Performance par Site
                </CardTitle>
              </CardHeader>
              <CardContent>
                {sites.length === 0 ? (
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Aucune donnée disponible</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sites.map((site) => (
                      <div key={site.site_id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-medium text-gray-900">{site.site_name}</h4>
                          <span className={`text-sm font-medium ${getPerformanceColor(site.data.completion_rate)}`}>
                            {site.data.completion_rate.toFixed(1)}%
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-3 text-sm">
                          <div>
                            <span className="text-gray-600">Tickets:</span>
                            <div className="font-semibold">{site.data.tickets_total}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Attente:</span>
                            <div className="font-semibold">{formatTime(site.data.average_wait_time)}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Satisfaction:</span>
                            <div className={`font-semibold ${getPerformanceColor(site.data.user_satisfaction)}`}>
                              {site.data.user_satisfaction.toFixed(1)}%
                            </div>
                          </div>
                        </div>

                        {site.data.busiest_hour && (
                          <p className="text-xs text-gray-500 mt-2">
                            Pic d'activité: {site.data.busiest_hour}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Performance par service */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Performance par Service
                </CardTitle>
              </CardHeader>
              <CardContent>
                {services.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Aucune donnée disponible</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {services.map((service) => (
                      <div key={service.service_id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-medium text-gray-900">{service.service_name}</h4>
                          <span className={`text-sm font-medium ${getPerformanceColor(service.satisfaction_rate)}`}>
                            {service.satisfaction_rate.toFixed(1)}%
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <span className="text-gray-600">Tickets traités:</span>
                            <div className="font-semibold">{service.tickets_count}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Temps moyen:</span>
                            <div className="font-semibold">{formatTime(service.average_wait)}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Informations générales */}
          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Insights & Recommandations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-medium text-blue-900 mb-2">
                      Service le plus demandé
                    </h4>
                    <p className="text-blue-800 text-sm">
                      {analytics.busiest_service || 'Pas de données disponibles'}
                    </p>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="font-medium text-green-900 mb-2">
                      Heure de pointe
                    </h4>
                    <p className="text-green-800 text-sm">
                      {analytics.busiest_hour || 'Pas de données disponibles'}
                    </p>
                  </div>

                  {analytics.tickets_pending > 0 && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <h4 className="font-medium text-yellow-900 mb-2">
                        Tickets en attente
                      </h4>
                      <p className="text-yellow-800 text-sm">
                        {analytics.tickets_pending} tickets nécessitent votre attention
                      </p>
                    </div>
                  )}

                  {analytics.completion_rate < 80 && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <h4 className="font-medium text-red-900 mb-2">
                        Amélioration nécessaire
                      </h4>
                      <p className="text-red-800 text-sm">
                        Le taux de completion ({analytics.completion_rate.toFixed(1)}%) est en dessous de l'objectif de 80%
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default Analytics;