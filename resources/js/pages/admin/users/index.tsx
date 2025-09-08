import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Users, Plus, UserCheck, Clock, Eye, Edit, Power, Shield, Key, Activity } from 'lucide-react';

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
}

interface Role {
  value: string;
  label: string;
}

interface Props {
  users: User[];
  sites: Site[];
  roles: Role[];
}

// Component pour les actions utilisateur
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
    <div className="flex flex-wrap gap-2 pt-4 border-t">
      <button
        onClick={handleResetPassword}
        disabled={isLoading !== null}
        className="flex items-center px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <Key className="h-3 w-3 mr-1" />
        {isLoading === 'reset-password' ? 'Réinitialisation...' : 'Réinitialiser mot de passe'}
      </button>

      <Link
        href={`/admin/users/${user.id}/sessions`}
        className="flex items-center px-3 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition-colors"
      >
        <Activity className="h-3 w-3 mr-1" />
        Sessions
      </Link>

      <button
        onClick={handleToggleStatus}
        disabled={isLoading !== null}
        className={`flex items-center px-3 py-1 text-xs rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
          user.is_active
            ? 'bg-red-100 text-red-700 hover:bg-red-200'
            : 'bg-green-100 text-green-700 hover:bg-green-200'
        }`}
      >
        <Power className="h-3 w-3 mr-1" />
        {isLoading === 'toggle-status' 
          ? (user.is_active ? 'Désactivation...' : 'Activation...')
          : (user.is_active ? 'Désactiver' : 'Activer')
        }
      </button>
    </div>
  );
};

const UsersIndex: React.FC<Props> = ({ users, sites, roles }) => {
  const activeUsers = users.filter(user => user.is_active);
  const verifiedUsers = users.filter(user => user.email_verified_at);
  const recentlyActiveUsers = users.filter(user => user.last_activity_at);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <Shield className="h-4 w-4 text-red-500" />;
      case 'MANAGER':
        return <UserCheck className="h-4 w-4 text-blue-500" />;
      case 'OPERATOR':
        return <Activity className="h-4 w-4 text-green-500" />;
      case 'AGENT':
        return <Users className="h-4 w-4 text-purple-500" />;
      default:
        return <Users className="h-4 w-4 text-gray-500" />;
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
      return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">Inactif</span>;
    }
    if (!user.email_verified_at) {
      return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">Non vérifié</span>;
    }
    return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Actif</span>;
  };

  return (
    <>
      <Head title="Gestion des Utilisateurs" />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Utilisateurs</h1>
              <p className="text-gray-600 mt-2">Gérer les utilisateurs et leurs accès</p>
            </div>
            <Link
              href="/admin/users/create"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Nouvel utilisateur
            </Link>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total utilisateurs</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{users.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Utilisateurs actifs</CardTitle>
                <UserCheck className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{activeUsers.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Comptes vérifiés</CardTitle>
                <Shield className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{verifiedUsers.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Récemment actifs</CardTitle>
                <Activity className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{recentlyActiveUsers.length}</div>
              </CardContent>
            </Card>
          </div>

          {/* Filtres par rôle */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin/users"
                className="px-3 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm hover:bg-blue-200 transition-colors"
              >
                Tous les utilisateurs
              </Link>
              {roles.map((role) => (
                <Link
                  key={role.value}
                  href={`/admin/users?role=${role.value}`}
                  className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
                >
                  {role.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Liste des utilisateurs */}
          <div className="space-y-6">
            {users.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Aucun utilisateur
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Commencez par créer votre premier utilisateur.
                  </p>
                  <Link
                    href="/admin/users/create"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Créer un utilisateur
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {users.map((user) => (
                  <Card key={user.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <CardTitle className="text-xl">{user.name}</CardTitle>
                            {getStatusBadge(user)}
                          </div>
                          <div className="space-y-1 text-sm text-gray-600">
                            <div className="flex items-center">
                              <span className="font-medium">Email:</span>
                              <span className="ml-2">{user.email}</span>
                            </div>
                            <div className="flex items-center">
                              {getRoleIcon(user.role)}
                              <span className="font-medium ml-1">Rôle:</span>
                              <span className={`ml-2 px-2 py-1 text-xs rounded-full ${getRoleBadgeClass(user.role)}`}>
                                {user.role_label}
                              </span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-medium">Site:</span>
                              <span className="ml-2">{user.site.name}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Link
                            href={`/admin/users/${user.id}`}
                            className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                            title="Voir les détails"
                          >
                            <Eye className="h-5 w-5" />
                          </Link>
                          <Link
                            href={`/admin/users/${user.id}/edit`}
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
                          <Clock className="h-4 w-4 text-gray-500" />
                          <span>
                            Dernière activité: {user.last_activity_human}
                          </span>
                        </div>
                        {!user.email_verified_at && (
                          <span className="text-yellow-600 text-xs">
                            Email non vérifié
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      <UserQuickActions user={user} />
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

export default UsersIndex;