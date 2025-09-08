import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Save, Users, Shield, UserCheck, Activity, MapPin, Mail } from 'lucide-react';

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
  counter_id?: number;
}

interface Role {
  value: string;
  label: string;
}

interface Props {
  user: User;
  sites: Site[];
  roles: Role[];
}

const UserEdit: React.FC<Props> = ({ user, sites, roles }) => {
  const { data, setData, put, processing, errors, isDirty } = useForm({
    site_id: user.site.id,
    name: user.name || '',
    email: user.email || '',
    role: user.role || '',
    counter_id: user.counter_id?.toString() || '',
    is_active: user.is_active,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    put(`/admin/users/${user.id}`);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <Shield className="h-5 w-5 text-red-500" />;
      case 'MANAGER':
        return <UserCheck className="h-5 w-5 text-blue-500" />;
      case 'OPERATOR':
        return <Activity className="h-5 w-5 text-green-500" />;
      case 'AGENT':
        return <Users className="h-5 w-5 text-purple-500" />;
      default:
        return <Users className="h-5 w-5 text-gray-500" />;
    }
  };

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'Accès complet à toutes les fonctionnalités du système';
      case 'MANAGER':
        return 'Gestion des sites et des équipes';
      case 'OPERATOR':
        return 'Gestion des files d\'attente et traitement des tickets';
      case 'AGENT':
        return 'Traitement basique des tickets';
      case 'DISPLAY':
        return 'Accès uniquement aux écrans d\'affichage';
      case 'KIOSK':
        return 'Accès uniquement aux bornes interactives';
      default:
        return '';
    }
  };

  return (
    <>
      <Head title={`Modifier - ${user.name}`} />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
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
                <h1 className="text-3xl font-bold text-gray-900">Modifier l'utilisateur</h1>
                <p className="text-gray-600 mt-2">{user.name}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Informations personnelles
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Nom */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Nom complet <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Nom complet de l'utilisateur"
                    required
                  />
                  {errors.name && (
                    <p className="text-red-600 text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Adresse email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      id="email"
                      value={data.email}
                      onChange={(e) => setData('email', e.target.value)}
                      className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.email ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="email@exemple.com"
                      required
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-600 text-sm mt-1">{errors.email}</p>
                  )}
                  <p className="text-sm text-gray-500 mt-1">
                    La modification de l'email nécessitera une nouvelle vérification
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Rôle et permissions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Rôle */}
                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                    Rôle de l'utilisateur <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-3">
                    {roles.map((role) => (
                      <label
                        key={role.value}
                        className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                          data.role === role.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={role.value}
                          checked={data.role === role.value}
                          onChange={(e) => setData('role', e.target.value)}
                          className="sr-only"
                        />
                        <div className="flex items-center space-x-3">
                          {getRoleIcon(role.value)}
                          <div>
                            <div className="font-medium text-gray-900">
                              {role.label}
                            </div>
                            <div className="text-sm text-gray-600">
                              {getRoleDescription(role.value)}
                            </div>
                          </div>
                        </div>
                        {data.role === role.value && (
                          <div className="ml-auto">
                            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          </div>
                        )}
                      </label>
                    ))}
                  </div>
                  {errors.role && (
                    <p className="text-red-600 text-sm mt-1">{errors.role}</p>
                  )}
                  {data.role !== user.role && (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        ⚠️ Le changement de rôle modifiera les permissions de cet utilisateur.
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  Affectation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Site */}
                <div>
                  <label htmlFor="site_id" className="block text-sm font-medium text-gray-700 mb-2">
                    Site assigné <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="site_id"
                    value={data.site_id}
                    onChange={(e) => setData('site_id', parseInt(e.target.value))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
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
                  {errors.site_id && (
                    <p className="text-red-600 text-sm mt-1">{errors.site_id}</p>
                  )}
                  {data.site_id !== user.site.id && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-800">
                        ℹ️ Le changement de site modifiera l'accès de cet utilisateur.
                      </p>
                    </div>
                  )}
                </div>

                {/* Guichet (si opérateur) */}
                {(data.role === 'OPERATOR' || data.role === 'AGENT') && (
                  <div>
                    <label htmlFor="counter_id" className="block text-sm font-medium text-gray-700 mb-2">
                      Guichet assigné (optionnel)
                    </label>
                    <input
                      type="number"
                      id="counter_id"
                      value={data.counter_id}
                      onChange={(e) => setData('counter_id', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.counter_id ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Numéro du guichet"
                      min="1"
                    />
                    {errors.counter_id && (
                      <p className="text-red-600 text-sm mt-1">{errors.counter_id}</p>
                    )}
                    <p className="text-sm text-gray-500 mt-1">
                      Laisser vide si l'utilisateur n'est pas assigné à un guichet spécifique
                    </p>
                  </div>
                )}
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
                    <h4 className="font-medium text-gray-900">Compte actif</h4>
                    <p className="text-sm text-gray-600">
                      {data.is_active 
                        ? 'L\'utilisateur peut se connecter et utiliser le système'
                        : 'L\'utilisateur ne peut pas se connecter'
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
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h4 className="text-sm font-medium text-red-800">
                          Attention - Compte désactivé
                        </h4>
                        <p className="text-sm text-red-700 mt-1">
                          Cet utilisateur ne pourra pas se connecter tant que le compte reste inactif.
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
                href={`/admin/users/${user.id}`}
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

export default UserEdit;