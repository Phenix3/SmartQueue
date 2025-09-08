import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ArrowLeft, Plus, Edit, Trash2, Power, Save, X, Monitor } from 'lucide-react';

interface Site {
  id: number;
  name: string;
  organization: {
    name: string;
  };
}

interface Counter {
  id: number;
  name: string;
  number: number;
  is_active: boolean;
  tickets_count?: number;
  current_ticket?: {
    id: number;
    number: string;
    service: {
      name: string;
      color: string;
    };
  };
  last_activity?: string;
}

interface Props {
  site: Site;
  counters: Counter[];
}

interface CounterFormData {
  name: string;
  number: number;
  is_active: boolean;
}

const SitesCounters: React.FC<Props> = ({ site, counters }) => {
  const [editingCounter, setEditingCounter] = useState<Counter | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const getNextCounterNumber = () => {
    if (counters.length === 0) return 1;
    return Math.max(...counters.map(c => c.number)) + 1;
  };

  const { data: createData, setData: setCreateData, post: createPost, processing: createProcessing, errors: createErrors, reset: resetCreate } = useForm<CounterFormData>({
    name: '',
    number: getNextCounterNumber(),
    is_active: true,
  });

  const { data: editData, setData: setEditData, put: editPut, processing: editProcessing, errors: editErrors, reset: resetEdit } = useForm<CounterFormData>({
    name: '',
    number: 1,
    is_active: true,
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPost(`/admin/sites/${site.id}/counters`, {
      onSuccess: () => {
        resetCreate();
        setShowCreateForm(false);
        setCreateData('number', getNextCounterNumber());
      },
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCounter) return;
    
    editPut(`/admin/counters/${editingCounter.id}`, {
      onSuccess: () => {
        resetEdit();
        setEditingCounter(null);
      },
    });
  };

  const startEdit = (counter: Counter) => {
    setEditingCounter(counter);
    setEditData({
      name: counter.name,
      number: counter.number,
      is_active: counter.is_active,
    });
  };

  const cancelEdit = () => {
    setEditingCounter(null);
    resetEdit();
  };

  const cancelCreate = () => {
    setShowCreateForm(false);
    resetCreate();
  };

  const isNumberTaken = (number: number, excludeId?: number) => {
    return counters.some(counter => counter.number === number && counter.id !== excludeId);
  };

  const sortedCounters = [...counters].sort((a, b) => a.number - b.number);

  return (
    <>
      <Head title={`Guichets - ${site.name}`} />
      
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
                <h1 className="text-3xl font-bold text-gray-900">Guichets</h1>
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
              Nouveau guichet
            </button>
          </div>

          {/* Formulaire de création */}
          {showCreateForm && (
            <Card className="mb-8 border-blue-200">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Créer un nouveau guichet</CardTitle>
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
                        Nom du guichet <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={createData.name}
                        onChange={(e) => setCreateData('name', e.target.value)}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          createErrors.name ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Ex: Guichet d'accueil, Bureau 1"
                        required
                      />
                      {createErrors.name && (
                        <p className="text-red-600 text-sm mt-1">{createErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Numéro <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={createData.number}
                        onChange={(e) => setCreateData('number', parseInt(e.target.value))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          createErrors.number ? 'border-red-500' : 'border-gray-300'
                        }`}
                        min="1"
                        max="999"
                        required
                      />
                      {createErrors.number && (
                        <p className="text-red-600 text-sm mt-1">{createErrors.number}</p>
                      )}
                      {isNumberTaken(createData.number) && (
                        <p className="text-red-600 text-sm mt-1">Ce numéro est déjà utilisé</p>
                      )}
                      <p className="text-sm text-gray-500 mt-1">
                        Numéro affiché sur les écrans (1-999)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Guichet actif</h4>
                      <p className="text-sm text-gray-600">
                        Le guichet pourra recevoir des tickets à traiter
                      </p>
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
                      disabled={createProcessing || isNumberTaken(createData.number)}
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {createProcessing ? 'Création...' : 'Créer le guichet'}
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Liste des guichets */}
          {counters.length === 0 && !showCreateForm ? (
            <Card>
              <CardContent className="text-center py-12">
                <Monitor className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun guichet configuré
                </h3>
                <p className="text-gray-600 mb-4">
                  Commencez par créer le premier guichet pour ce site.
                </p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Créer le premier guichet
                </button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedCounters.map((counter) => (
                <Card key={counter.id} className={editingCounter?.id === counter.id ? 'ring-2 ring-blue-500' : ''}>
                  <CardContent className="p-6">
                    {editingCounter?.id === counter.id ? (
                      /* Formulaire d'édition */
                      <form onSubmit={handleEditSubmit} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Nom du guichet <span className="text-red-500">*</span>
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
                            Numéro <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            value={editData.number}
                            onChange={(e) => setEditData('number', parseInt(e.target.value))}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                              editErrors.number ? 'border-red-500' : 'border-gray-300'
                            }`}
                            min="1"
                            max="999"
                            required
                          />
                          {editErrors.number && (
                            <p className="text-red-600 text-sm mt-1">{editErrors.number}</p>
                          )}
                          {isNumberTaken(editData.number, editingCounter.id) && (
                            <p className="text-red-600 text-sm mt-1">Ce numéro est déjà utilisé</p>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900">Guichet actif</h4>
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

                        <div className="flex justify-end space-x-2">
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="px-3 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                          >
                            Annuler
                          </button>
                          <button
                            type="submit"
                            disabled={editProcessing || isNumberTaken(editData.number, editingCounter.id)}
                            className="inline-flex items-center px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
                          >
                            <Save className="h-3 w-3 mr-1" />
                            {editProcessing ? 'Enregistrement...' : 'Enregistrer'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      /* Affichage normal */
                      <>
                        <div className="text-center mb-4">
                          <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-3">
                            <span className="text-xl font-bold">#{counter.number}</span>
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900">{counter.name}</h3>
                          <span
                            className={`inline-block px-2 py-1 text-xs rounded-full mt-2 ${
                              counter.is_active
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {counter.is_active ? 'Actif' : 'Inactif'}
                          </span>
                        </div>

                        {/* Ticket actuel */}
                        {counter.current_ticket ? (
                          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium text-blue-900">
                                  Ticket #{counter.current_ticket.number}
                                </div>
                                <div className="text-sm text-blue-700">
                                  {counter.current_ticket.service.name}
                                </div>
                              </div>
                              <div 
                                className="w-4 h-4 rounded-full"
                                style={{ backgroundColor: counter.current_ticket.service.color }}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg text-center">
                            <div className="text-sm text-gray-600">Aucun ticket en cours</div>
                          </div>
                        )}

                        {/* Statistiques */}
                        <div className="mb-4 space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Tickets traités:</span>
                            <span className="font-medium">{counter.tickets_count || 0}</span>
                          </div>
                          {counter.last_activity && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Dernière activité:</span>
                              <span className="font-medium text-xs">
                                {new Date(counter.last_activity).toLocaleString()}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex justify-center space-x-2">
                          <button
                            onClick={() => startEdit(counter)}
                            className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                            title="Modifier"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <form method="put" action={`/admin/counters/${counter.id}/toggle-status`} className="inline">
                            <button
                              type="submit"
                              className={`p-2 transition-colors ${
                                counter.is_active
                                  ? 'text-gray-600 hover:text-red-600'
                                  : 'text-gray-600 hover:text-green-600'
                              }`}
                              title={counter.is_active ? 'Désactiver' : 'Activer'}
                            >
                              <Power className="h-4 w-4" />
                            </button>
                          </form>
                          <button
                            className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                            title="Supprimer"
                            disabled={counter.current_ticket !== null}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Informations utiles */}
          {counters.length > 0 && (
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Informations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Configuration des guichets</h4>
                    <ul className="text-gray-600 space-y-1">
                      <li>• Les numéros sont affichés sur les écrans d'information</li>
                      <li>• Seuls les guichets actifs peuvent recevoir des tickets</li>
                      <li>• La numérotation doit être unique par site</li>
                      <li>• Les guichets peuvent être réorganisés par numéro</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Statistiques</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total guichets:</span>
                        <span className="font-medium">{counters.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Guichets actifs:</span>
                        <span className="font-medium text-green-600">
                          {counters.filter(c => c.is_active).length}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>En service:</span>
                        <span className="font-medium text-blue-600">
                          {counters.filter(c => c.current_ticket).length}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
};

export default SitesCounters;