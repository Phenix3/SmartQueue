import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Plus, Edit, Trash2, Power, Save, X, Settings } from 'lucide-react';

interface Site {
  id: number;
  name: string;
  organization: {
    name: string;
  };
}

interface Service {
  id: number;
  name: string;
  short_code: string;
  color: string;
  priority: number;
  is_active: boolean;
  strategy?: Record<string, any>;
  tickets_count?: number;
  tickets_pending?: number;
}

interface Props {
  site: Site;
  services: Service[];
}

interface ServiceFormData {
  name: string;
  short_code: string;
  color: string;
  priority: number;
  is_active: boolean;
  strategy: {
    mode: string;
    weights?: Record<string, number>;
  };
}

const SitesServices: React.FC<Props> = ({ site, services }) => {
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const { data: createData, setData: setCreateData, post: createPost, processing: createProcessing, errors: createErrors, reset: resetCreate } = useForm<ServiceFormData>({
    name: '',
    short_code: '',
    color: '#3B82F6',
    priority: services.length + 1,
    is_active: true,
    strategy: {
      mode: 'fifo',
    },
  });

  const { data: editData, setData: setEditData, put: editPut, processing: editProcessing, errors: editErrors, reset: resetEdit } = useForm<ServiceFormData>({
    name: '',
    short_code: '',
    color: '#3B82F6',
    priority: 1,
    is_active: true,
    strategy: {
      mode: 'fifo',
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPost(`/admin/sites/${site.id}/services`, {
      onSuccess: () => {
        resetCreate();
        setShowCreateForm(false);
      },
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    
    editPut(`/admin/services/${editingService.id}`, {
      onSuccess: () => {
        resetEdit();
        setEditingService(null);
      },
    });
  };

  const startEdit = (service: Service) => {
    setEditingService(service);
    setEditData({
      name: service.name,
      short_code: service.short_code,
      color: service.color,
      priority: service.priority,
      is_active: service.is_active,
      strategy: service.strategy || { mode: 'fifo' },
    });
  };

  const cancelEdit = () => {
    setEditingService(null);
    resetEdit();
  };

  const cancelCreate = () => {
    setShowCreateForm(false);
    resetCreate();
  };

  const getStrategyLabel = (strategy?: Record<string, any>) => {
    const mode = strategy?.mode || 'fifo';
    const labels: Record<string, string> = {
      'fifo': 'Premier arrivé, premier servi',
      'priority': 'Par priorité',
      'weighted': 'Pondérée',
    };
    return labels[mode] || mode;
  };

  const predefinedColors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B',
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
  ];

  return (
    <>
      <Head title={`Services - ${site.name}`} />
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Link
                href={`/admin/sites/${site.id}`}
                className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Retour
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Services</h1>
                <p className="text-gray-600 mt-2">
                  {site.name} • {site.organization.name}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Nouveau service
            </button>
          </div>

          {/* Formulaire de création */}
          {showCreateForm && (
            <Card className="mb-8 border-blue-200">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Créer un nouveau service</CardTitle>
                  <button
                    onClick={cancelCreate}
                    className="text-gray-600 hover:text-gray-900"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nom du service <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={createData.name}
                        onChange={(e) => setCreateData('name', e.target.value)}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          createErrors.name ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Ex: Urologie, Cardiologie"
                        required
                      />
                      {createErrors.name && (
                        <p className="text-red-600 text-sm mt-1">{createErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Code court <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={createData.short_code}
                        onChange={(e) => setCreateData('short_code', e.target.value.toUpperCase())}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          createErrors.short_code ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Ex: UR, CA"
                        maxLength={3}
                        required
                      />
                      {createErrors.short_code && (
                        <p className="text-red-600 text-sm mt-1">{createErrors.short_code}</p>
                      )}
                      <p className="text-sm text-gray-500 mt-1">
                        2-3 caractères pour la numérotation des tickets (UR-001)
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Couleur
                      </label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={createData.color}
                          onChange={(e) => setCreateData('color', e.target.value)}
                          className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                        />
                        <div className="flex flex-wrap gap-2">
                          {predefinedColors.map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setCreateData('color', color)}
                              className="w-6 h-6 rounded border-2 border-gray-300"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Priorité
                      </label>
                      <input
                        type="number"
                        value={createData.priority}
                        onChange={(e) => setCreateData('priority', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="1"
                        max="100"
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Plus le nombre est élevé, plus le service est prioritaire
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stratégie de file d'attente
                    </label>
                    <select
                      value={createData.strategy.mode}
                      onChange={(e) => setCreateData('strategy', { ...createData.strategy, mode: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="fifo">Premier arrivé, premier servi</option>
                      <option value="priority">Par priorité</option>
                      <option value="weighted">Pondérée (RDV/Sans RDV)</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Service actif</h4>
                      <p className="text-sm text-gray-600">Le service acceptera de nouveaux tickets</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={createData.is_active}
                        onChange={(e) => setCreateData('is_active', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={cancelCreate}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={createProcessing}
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {createProcessing ? 'Création...' : 'Créer le service'}
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Liste des services */}
          {services.length === 0 && !showCreateForm ? (
            <Card>
              <CardContent className="text-center py-12">
                <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun service configuré
                </h3>
                <p className="text-gray-600 mb-4">
                  Commencez par créer le premier service pour ce site.
                </p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Créer le premier service
                </button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {services.map((service) => (
                <Card key={service.id}>
                  <CardContent className="p-6">
                    {editingService?.id === service.id ? (
                      /* Formulaire d'édition */
                      <form onSubmit={handleEditSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Nom du service <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={editData.name}
                              onChange={(e) => setEditData('name', e.target.value)}
                              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                editErrors.name ? 'border-red-500' : 'border-gray-300'
                              }`}
                              required
                            />
                            {editErrors.name && (
                              <p className="text-red-600 text-sm mt-1">{editErrors.name}</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Code court <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={editData.short_code}
                              onChange={(e) => setEditData('short_code', e.target.value.toUpperCase())}
                              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                editErrors.short_code ? 'border-red-500' : 'border-gray-300'
                              }`}
                              maxLength={3}
                              required
                            />
                            {editErrors.short_code && (
                              <p className="text-red-600 text-sm mt-1">{editErrors.short_code}</p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Couleur
                            </label>
                            <div className="flex items-center space-x-3">
                              <input
                                type="color"
                                value={editData.color}
                                onChange={(e) => setEditData('color', e.target.value)}
                                className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                              />
                              <div className="flex flex-wrap gap-2">
                                {predefinedColors.map((color) => (
                                  <button
                                    key={color}
                                    type="button"
                                    onClick={() => setEditData('color', color)}
                                    className="w-6 h-6 rounded border-2 border-gray-300"
                                    style={{ backgroundColor: color }}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Priorité
                            </label>
                            <input
                              type="number"
                              value={editData.priority}
                              onChange={(e) => setEditData('priority', parseInt(e.target.value))}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              min="1"
                              max="100"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Stratégie de file d'attente
                          </label>
                          <select
                            value={editData.strategy.mode}
                            onChange={(e) => setEditData('strategy', { ...editData.strategy, mode: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="fifo">Premier arrivé, premier servi</option>
                            <option value="priority">Par priorité</option>
                            <option value="weighted">Pondérée (RDV/Sans RDV)</option>
                          </select>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900">Service actif</h4>
                            <p className="text-sm text-gray-600">Le service acceptera de nouveaux tickets</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editData.is_active}
                              onChange={(e) => setEditData('is_active', e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>

                        <div className="flex justify-end space-x-3">
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            Annuler
                          </button>
                          <button
                            type="submit"
                            disabled={editProcessing}
                            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                          >
                            <Save className="h-4 w-4 mr-2" />
                            {editProcessing ? 'Enregistrement...' : 'Enregistrer'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      /* Affichage normal */
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                            style={{ backgroundColor: service.color }}
                          >
                            {service.short_code}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                              <span>Code: {service.short_code}</span>
                              <span>Priorité: {service.priority}</span>
                              <span>Stratégie: {getStrategyLabel(service.strategy)}</span>
                            </div>
                            {service.tickets_count !== undefined && (
                              <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                                <span>Total tickets: {service.tickets_count}</span>
                                {service.tickets_pending !== undefined && (
                                  <span className="text-yellow-600">En attente: {service.tickets_pending}</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          <span
                            className={`px-3 py-1 text-sm rounded-full ${
                              service.is_active
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {service.is_active ? 'Actif' : 'Inactif'}
                          </span>

                          <div className="flex space-x-2">
                            <button
                              onClick={() => startEdit(service)}
                              className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                              title="Modifier"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <form method="put" action={`/admin/services/${service.id}/toggle-status`} className="inline">
                              <button
                                type="submit"
                                className={`p-2 transition-colors ${
                                  service.is_active
                                    ? 'text-gray-600 hover:text-red-600'
                                    : 'text-gray-600 hover:text-green-600'
                                }`}
                                title={service.is_active ? 'Désactiver' : 'Activer'}
                              >
                                <Power className="h-4 w-4" />
                              </button>
                            </form>
                            <button
                              className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                              title="Supprimer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default SitesServices;