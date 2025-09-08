import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Activity, Monitor, Smartphone, Tablet, Globe, Clock, MapPin } from 'lucide-react';

interface Site {
  id: number;
  name: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'MANAGER' | 'OPERATOR' | 'AGENT' | 'DISPLAY' | 'KIOSK';
  role_label: string;
  is_active: boolean;
  site: Site;
}

interface Session {
  id: string;
  ip_address: string;
  user_agent: string;
  device_type: string;
  last_activity: string;
  is_current: boolean;
}

interface Props {
  user: User;
  sessions: Session[];
}

const UserSessions: React.FC<Props> = ({ user, sessions }) => {
  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType.toLowerCase()) {
      case 'tablet':
        return <Tablet className="h-5 w-5 text-blue-500" />;
      case 'mobile':
        return <Smartphone className="h-5 w-5 text-green-500" />;
      case 'desktop':
        return <Monitor className="h-5 w-5 text-gray-600" />;
      default:
        return <Globe className="h-5 w-5 text-gray-500" />;
    }
  };

  const formatLastActivity = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  return (
    <>
      <Head title={`Sessions - ${user.name}`} />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Link
                href={`/admin/users/${user.id}`}
                className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Retour
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Sessions actives</h1>
                <p className="text-gray-600 mt-2">{user.name} ({user.role_label})</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Informations utilisateur */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="h-5 w-5 mr-2" />
                  Informations de l'utilisateur
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Nom</label>
                    <p className="text-gray-900">{user.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <p className="text-gray-900">{user.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Site</label>
                    <p className="text-gray-900 flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {user.site.name}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sessions actives */}
            <Card>
              <CardHeader>
                <CardTitle>Sessions actives</CardTitle>
              </CardHeader>
              <CardContent>
                {sessions.length === 0 ? (
                  <div className="text-center py-12">
                    <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Aucune session active
                    </h3>
                    <p className="text-gray-600">
                      Cet utilisateur n'a actuellement aucune session active.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sessions.map((session) => (
                      <div
                        key={session.id}
                        className={`p-4 rounded-lg border ${
                          session.is_current
                            ? 'border-blue-200 bg-blue-50'
                            : 'border-gray-200 bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0">
                              {getDeviceIcon(session.device_type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2 mb-2">
                                <h4 className="text-lg font-medium text-gray-900">
                                  {session.device_type}
                                </h4>
                                {session.is_current && (
                                  <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                                    Session actuelle
                                  </span>
                                )}
                              </div>
                              
                              <div className="space-y-2 text-sm text-gray-600">
                                <div className="flex items-center">
                                  <Globe className="h-4 w-4 mr-2" />
                                  <span className="font-medium">IP:</span>
                                  <span className="ml-1 font-mono">{session.ip_address}</span>
                                </div>
                                
                                <div className="flex items-center">
                                  <Clock className="h-4 w-4 mr-2" />
                                  <span className="font-medium">Dernière activité:</span>
                                  <span className="ml-1">{formatLastActivity(session.last_activity)}</span>
                                </div>
                              </div>
                              
                              <div className="mt-3">
                                <p className="text-xs text-gray-500">
                                  <span className="font-medium">User Agent:</span> {session.user_agent}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Informations de sécurité */}
            <Card>
              <CardHeader>
                <CardTitle>Informations de sécurité</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">
                    À propos des sessions
                  </h4>
                  <p className="text-blue-800 text-sm">
                    Les sessions sont automatiquement créées lorsqu'un utilisateur se connecte. 
                    Chaque appareil ou navigateur génère une session unique. Si vous remarquez 
                    une activité suspecte, contactez votre administrateur système.
                  </p>
                </div>

                <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-900 mb-2">
                    Sécurité des comptes
                  </h4>
                  <p className="text-yellow-800 text-sm">
                    Si cet utilisateur signale une activité non autorisée, vous pouvez 
                    réinitialiser son mot de passe ou désactiver temporairement son compte 
                    depuis la page de profil utilisateur.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserSessions;