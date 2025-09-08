import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Edit, Users, Shield, UserCheck, Clock, Activity, Key, Power, Mail, MapPin, BarChart3 } from 'lucide-react';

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
  last_activity_at?: string;
  last_activity_human: string;
  site: Site;
  email_verified_at?: string;
  counter_id?: number;
  created_at: string;
  updated_at: string;
}

interface UserStats {
  tickets_processed_today: number;
  tickets_processed_total: number;
  average_processing_time: number;
}

interface Props {
  user: User;
  userStats: UserStats;
}

// Component pour les actions rapides
const UserQuickActions: React.FC<{ user: User }> = ({ user }) => {
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleResetPassword = async () => {
    if (!confirm('Êtes-vous sûr de vouloir réinitialiser le mot de passe de cet utilisateur ? Un nouveau mot de passe sera généré et envoyé par email.')) {
      return;
    }

    setIsLoading('reset-password');
    router.put(`/admin/users/${user.id}/reset-password`, {}, {
      onFinish: () => setIsLoading(null),
      onSuccess: () => {
        // Optionnel: afficher une notification de succès
      }
    });
  };

  const handleToggleStatus = async () => {
    const action = user.is_active ? 'désactiver' : 'activer';
    const message = user.is_active 
      ? 'Êtes-vous sûr de vouloir désactiver ce compte ? L\'utilisateur ne pourra plus se connecter.'
      : 'Êtes-vous sûr de vouloir activer ce compte ? L\'utilisateur pourra se connecter.';
    
    if (!confirm(message)) {
      return;
    }

    setIsLoading('toggle-status');
    router.put(`/admin/users/${user.id}/toggle-status`, {}, {
      onFinish: () => setIsLoading(null),
      onSuccess: () => {
        // Optionnel: afficher une notification de succès
      }
    });
  };

  return (
    <>
      <button
        onClick={handleResetPassword}
        disabled={isLoading !== null}
        className="w-full flex items-center justify-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <Key className="h-4 w-4 mr-2" />
        {isLoading === 'reset-password' ? 'Réinitialisation...' : 'Réinitialiser mot de passe'}
      </button>

      <Link
        href={`/admin/users/${user.id}/sessions`}
        className="w-full flex items-center justify-center px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
      >
        <Activity className="h-4 w-4 mr-2" />
        Voir les sessions
      </Link>

      <button
        onClick={handleToggleStatus}
        disabled={isLoading !== null}
        className={`w-full flex items-center justify-center px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
          user.is_active
            ? 'bg-red-100 text-red-700 hover:bg-red-200'
            : 'bg-green-100 text-green-700 hover:bg-green-200'
        }`}
      >
        <Power className="h-4 w-4 mr-2" />
        {isLoading === 'toggle-status'
          ? (user.is_active ? 'Désactivation...' : 'Activation...')
          : (user.is_active ? 'Désactiver le compte' : 'Activer le compte')
        }
      </button>
    </>
  );
};

const UserShow: React.FC<Props> = ({ user, userStats }) => {
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <Shield className="h-6 w-6 text-red-500" />;
      case 'MANAGER':
        return <UserCheck className="h-6 w-6 text-blue-500" />;
      case 'OPERATOR':
        return <Activity className="h-6 w-6 text-green-500" />;
      case 'AGENT':
        return <Users className="h-6 w-6 text-purple-500" />;
      default:
        return <Users className="h-6 w-6 text-gray-500" />;
    }
  };

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-100 text-red-800';
      case 'MANAGER':
        return 'bg-blue-100 text-blue-800';
      case 'OPERATOR':
        return 'bg-green-100 text-green-800';
      case 'AGENT':
        return 'bg-purple-100 text-purple-800';
      case 'DISPLAY':
        return 'bg-gray-100 text-gray-800';
      case 'KIOSK':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBadge = (user: User) => {
    if (!user.is_active) {
      return <span className="px-3 py-1 text-sm rounded-full bg-gray-100 text-gray-800">Inactif</span>;
    }
    if (!user.email_verified_at) {
      return <span className="px-3 py-1 text-sm rounded-full bg-yellow-100 text-yellow-800">Non vérifié</span>;
    }
    return <span className="px-3 py-1 text-sm rounded-full bg-green-100 text-green-800">Actif</span>;
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) {
      return `${Math.round(minutes)} min`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}min`;
  };

  const hasOperatorStats = user.role === 'OPERATOR' && Object.keys(userStats).length > 0;

  return (
    <>
      <Head title={`Utilisateur - ${user.name}`} />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Link
                href="/admin/users"
                className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Retour
              </Link>
              <div className="flex items-center space-x-4">
                {getRoleIcon(user.role)}
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
                  <p className="text-gray-600 mt-1">{user.role_label}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {getStatusBadge(user)}
              <Link
                href={`/admin/users/${user.id}/edit`}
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
                    <Users className="h-5 w-5 mr-2" />
                    Informations générales
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Nom complet</label>
                      <p className="text-gray-900">{user.name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Adresse email</label>
                      <p className="text-gray-900 flex items-center">
                        <Mail className="h-4 w-4 mr-1" />
                        {user.email}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Rôle</label>
                      <div className="flex items-center space-x-2">
                        {getRoleIcon(user.role)}
                        <span className={`px-3 py-1 text-sm rounded-full ${getRoleBadgeClass(user.role)}`}>
                          {user.role_label}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Site assigné</label>
                      <p className="text-gray-900 flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        {user.site.name}
                      </p>
                    </div>
                    {user.counter_id && (
                      <div className="col-span-2">
                        <label className="text-sm font-medium text-gray-700">Guichet assigné</label>
                        <p className="text-gray-900">Guichet #{user.counter_id}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    Activité et statut
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Statut du compte</label>
                      <div className="flex items-center space-x-2">
                        {user.is_active ? (
                          <UserCheck className="h-4 w-4 text-green-500" />
                        ) : (
                          <Users className="h-4 w-4 text-gray-500" />
                        )}
                        <span className="text-gray-900">
                          {user.is_active ? 'Compte actif' : 'Compte inactif'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Email vérifié</label>
                      <div className="flex items-center space-x-2">
                        <Mail className={`h-4 w-4 ${user.email_verified_at ? 'text-green-500' : 'text-yellow-500'}`} />
                        <span className="text-gray-900">
                          {user.email_verified_at ? 'Vérifié' : 'Non vérifié'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Dernière activité</label>
                      <p className="text-gray-900 flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {user.last_activity_human}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Membre depuis</label>
                      <p className="text-gray-900">
                        {new Date(user.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {user.email_verified_at && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="text-sm text-green-800">
                        Email vérifié le {new Date(user.email_verified_at).toLocaleString()}
                      </div>
                    </div>
                  )}

                  {!user.is_active && (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="text-sm text-yellow-800">
                        ⚠️ Ce compte est désactivé et l'utilisateur ne peut pas se connecter.
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Statistiques opérateur */}
              {hasOperatorStats && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <BarChart3 className="h-5 w-5 mr-2" />
                      Statistiques d'opérateur
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{userStats.tickets_processed_today}</div>
                        <div className="text-sm text-gray-600">Tickets aujourd'hui</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{userStats.tickets_processed_total}</div>
                        <div className="text-sm text-gray-600">Total traités</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          {formatTime(userStats.average_processing_time)}
                        </div>
                        <div className="text-sm text-gray-600">Temps moyen</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Actions et liens rapides */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Actions rapides</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <UserQuickActions user={user} />
                </CardContent>
              </Card>

              {/* Liens rapides */}
              <Card>
                <CardHeader>
                  <CardTitle>Liens rapides</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link
                    href={`/admin/sites/${user.site.id}`}
                    className="w-full flex items-center justify-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <MapPin className="h-4 w-4 mr-2" />
                    Voir le site
                  </Link>

                  {user.role === 'OPERATOR' && (
                    <a
                      href={`/operator/${user.site.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                    >
                      <Activity className="h-4 w-4 mr-2" />
                      Interface Opérateur
                    </a>
                  )}

                  {(user.role === 'DISPLAY' || user.role === 'KIOSK') && (
                    <a
                      href={user.role === 'DISPLAY' ? `/display/${user.site.id}` : `/kiosk/${user.site.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                    >
                      {user.role === 'DISPLAY' ? (
                        <>
                          <Activity className="h-4 w-4 mr-2" />
                          Interface Affichage
                        </>
                      ) : (
                        <>
                          <Users className="h-4 w-4 mr-2" />
                          Interface Kiosk
                        </>
                      )}
                    </a>
                  )}
                </CardContent>
              </Card>

              {/* Informations système */}
              <Card>
                <CardHeader>
                  <CardTitle>Informations système</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <label className="font-medium text-gray-700">ID utilisateur</label>
                    <p className="text-gray-900 font-mono">#{user.id}</p>
                  </div>
                  <div>
                    <label className="font-medium text-gray-700">Créé le</label>
                    <p className="text-gray-900">{new Date(user.created_at).toLocaleString()}</p>
                  </div>
                  <div>
                    <label className="font-medium text-gray-700">Modifié le</label>
                    <p className="text-gray-900">{new Date(user.updated_at).toLocaleString()}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserShow;