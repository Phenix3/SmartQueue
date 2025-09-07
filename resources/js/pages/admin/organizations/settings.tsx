import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Save, Palette, Bell, Settings2, Globe } from 'lucide-react';

interface Organization {
  id: number;
  name: string;
  description?: string;
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  settings?: {
    branding?: {
      logo_url?: string;
      primary_color?: string;
      secondary_color?: string;
    };
    notifications?: {
      email_enabled?: boolean;
      sms_enabled?: boolean;
    };
    queue?: {
      default_strategy?: string;
      max_wait_time_minutes?: number;
    };
    general?: {
      timezone?: string;
      language?: string;
    };
  };
}

interface Props {
  organization: Organization;
}

const OrganizationSettings: React.FC<Props> = ({ organization }) => {
  const { data, setData, put, processing, errors, isDirty } = useForm({
    settings: {
      branding: {
        logo_url: organization.settings?.branding?.logo_url || '',
        primary_color: organization.settings?.branding?.primary_color || '#3B82F6',
        secondary_color: organization.settings?.branding?.secondary_color || '#10B981',
      },
      notifications: {
        email_enabled: organization.settings?.notifications?.email_enabled ?? true,
        sms_enabled: organization.settings?.notifications?.sms_enabled ?? false,
      },
      queue: {
        default_strategy: organization.settings?.queue?.default_strategy || 'fifo',
        max_wait_time_minutes: organization.settings?.queue?.max_wait_time_minutes || 120,
      },
      general: {
        timezone: organization.settings?.general?.timezone || 'Europe/Paris',
        language: organization.settings?.general?.language || 'fr',
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    put(`/admin/organizations/${organization.id}/settings`);
  };

  const updateNestedSetting = (category: string, key: string, value: any) => {
    setData('settings', {
      ...data.settings,
      [category]: {
        ...data.settings[category as keyof typeof data.settings],
        [key]: value,
      },
    });
  };

  return (
    <>
      <Head title={`Paramètres - ${organization.name}`} />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex items-center mb-8">
            <a
              href={`/admin/organizations/${organization.id}`}
              className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Retour
            </a>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
              <p className="text-gray-600 mt-2">{organization.name}</p>
            </div>
            {isDirty && (
              <button
                onClick={handleSubmit}
                disabled={processing}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <Save className="h-5 w-5 mr-2" />
                {processing ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Image de marque */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Palette className="h-5 w-5 mr-2" />
                  Image de marque
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL du logo
                  </label>
                  <input
                    type="url"
                    value={data.settings.branding.logo_url}
                    onChange={(e) => updateNestedSetting('branding', 'logo_url', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="https://example.com/logo.png"
                  />
                  {errors['settings.branding.logo_url'] && (
                    <p className="text-red-600 text-sm mt-1">{errors['settings.branding.logo_url']}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Couleur principale
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        value={data.settings.branding.primary_color}
                        onChange={(e) => updateNestedSetting('branding', 'primary_color', e.target.value)}
                        className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        value={data.settings.branding.primary_color}
                        onChange={(e) => updateNestedSetting('branding', 'primary_color', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        pattern="^#[0-9A-Fa-f]{6}$"
                        placeholder="#3B82F6"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Couleur secondaire
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        value={data.settings.branding.secondary_color}
                        onChange={(e) => updateNestedSetting('branding', 'secondary_color', e.target.value)}
                        className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        value={data.settings.branding.secondary_color}
                        onChange={(e) => updateNestedSetting('branding', 'secondary_color', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        pattern="^#[0-9A-Fa-f]{6}$"
                        placeholder="#10B981"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bell className="h-5 w-5 mr-2" />
                  Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Notifications par email</h4>
                    <p className="text-sm text-gray-600">Recevoir des notifications par email pour les événements importants</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.settings.notifications.email_enabled}
                      onChange={(e) => updateNestedSetting('notifications', 'email_enabled', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Notifications SMS</h4>
                    <p className="text-sm text-gray-600">Recevoir des notifications par SMS pour les alertes critiques</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.settings.notifications.sms_enabled}
                      onChange={(e) => updateNestedSetting('notifications', 'sms_enabled', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* Gestion de la file d'attente */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Settings2 className="h-5 w-5 mr-2" />
                  File d'attente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stratégie par défaut
                  </label>
                  <select
                    value={data.settings.queue.default_strategy}
                    onChange={(e) => updateNestedSetting('queue', 'default_strategy', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="fifo">Premier arrivé, premier servi (FIFO)</option>
                    <option value="priority">Priorité</option>
                    <option value="weighted">Pondérée</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Temps d'attente maximum (minutes)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="480"
                    value={data.settings.queue.max_wait_time_minutes}
                    onChange={(e) => updateNestedSetting('queue', 'max_wait_time_minutes', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="text-sm text-gray-600 mt-1">
                    Durée maximale qu'un ticket peut rester en attente avant d'être automatiquement annulé
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Paramètres généraux */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Globe className="h-5 w-5 mr-2" />
                  Paramètres généraux
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fuseau horaire
                    </label>
                    <select
                      value={data.settings.general.timezone}
                      onChange={(e) => updateNestedSetting('general', 'timezone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="Europe/Paris">Europe/Paris</option>
                      <option value="Europe/London">Europe/London</option>
                      <option value="America/New_York">America/New_York</option>
                      <option value="America/Los_Angeles">America/Los_Angeles</option>
                      <option value="Asia/Tokyo">Asia/Tokyo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Langue
                    </label>
                    <select
                      value={data.settings.general.language}
                      onChange={(e) => updateNestedSetting('general', 'language', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="fr">Français</option>
                      <option value="en">English</option>
                      <option value="es">Español</option>
                      <option value="de">Deutsch</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bouton de sauvegarde fixe en bas */}
            {isDirty && (
              <div className="sticky bottom-8 flex justify-end">
                <button
                  type="submit"
                  disabled={processing}
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  <Save className="h-5 w-5 mr-2" />
                  {processing ? 'Enregistrement...' : 'Enregistrer les modifications'}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </>
  );
};

export default OrganizationSettings;