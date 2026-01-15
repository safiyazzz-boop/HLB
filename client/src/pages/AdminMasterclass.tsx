import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit2, Trash2, Eye, EyeOff, Plus, Users, X, Copy, ExternalLink, CopyPlus, Mail, Send, Link, Pencil, UserPlus } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

// Color mapping based on participation count
const getParticipationColor = (count: number): string => {
  if (count === 1) return 'text-blue-600';
  if (count === 2) return 'text-green-600';
  if (count === 3) return 'text-orange-600';
  return 'text-red-600';
};

const getParticipationBgColor = (count: number): string => {
  if (count === 1) return 'bg-blue-100';
  if (count === 2) return 'bg-green-100';
  if (count === 3) return 'bg-orange-100';
  return 'bg-red-100';
};

interface MasterclassFormData {
  title: string;
  description: string;
  date: string;
  time: string;
  priceHt: string;
  placesTotal: number;
  teamsLink: string;
  visible: number;
}

const initialFormData: MasterclassFormData = {
  title: '',
  description: '',
  date: '',
  time: '',
  priceHt: '39',
  placesTotal: 20,
  teamsLink: '',
  visible: 1,
};

interface AddParticipantFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyType: string;
}

const initialParticipantData: AddParticipantFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  companyType: '',
};

export default function AdminMasterclass() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [showRegistrants, setShowRegistrants] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showAddParticipantModal, setShowAddParticipantModal] = useState(false);
  const [selectedMasterclassId, setSelectedMasterclassId] = useState<number | null>(null);
  const [formData, setFormData] = useState<MasterclassFormData>(initialFormData);
  const [participantData, setParticipantData] = useState<AddParticipantFormData>(initialParticipantData);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showTeamsLinkModal, setShowTeamsLinkModal] = useState(false);
  const [teamsLinkInput, setTeamsLinkInput] = useState('');

  const utils = trpc.useUtils();
  const { data: masterclasses, isLoading } = trpc.admin.getMasterclasses.useQuery();
  const { data: registrants, isLoading: registrantsLoading } = trpc.admin.getMasterclassRegistrants.useQuery(
    { masterclassId: selectedMasterclassId || 0 },
    { enabled: !!selectedMasterclassId && showRegistrants }
  );

  const createMutation = trpc.admin.createMasterclass.useMutation({
    onSuccess: () => {
      toast.success('Masterclass créée avec succès');
      setIsCreateOpen(false);
      setFormData(initialFormData);
      utils.admin.getMasterclasses.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la création');
    },
  });

  const updateMutation = trpc.admin.updateMasterclass.useMutation({
    onSuccess: () => {
      toast.success('Masterclass mise à jour');
      setIsEditOpen(false);
      setFormData(initialFormData);
      setSelectedMasterclassId(null);
      utils.admin.getMasterclasses.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la mise à jour');
    },
  });

  const toggleVisibilityMutation = trpc.admin.toggleMasterclassVisibility.useMutation({
    onSuccess: (data) => {
      toast.success(data.visible === 1 ? 'Masterclass visible' : 'Masterclass masquée');
      utils.admin.getMasterclasses.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors du changement de visibilité');
    },
  });

  const deleteMutation = trpc.admin.deleteMasterclass.useMutation({
    onSuccess: () => {
      toast.success('Masterclass supprimée');
      setDeleteConfirmId(null);
      utils.admin.getMasterclasses.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la suppression');
    },
  });

  const duplicateMutation = trpc.admin.duplicateMasterclass.useMutation({
    onSuccess: () => {
      toast.success('Masterclass dupliquée avec succès');
      utils.admin.getMasterclasses.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la duplication');
    },
  });

  const sendBulkEmailMutation = trpc.admin.sendBulkEmail.useMutation({
    onSuccess: (data) => {
      toast.success(`Email envoyé à ${data.sent} participant(s)`);
      setShowEmailModal(false);
      setEmailSubject('');
      setEmailMessage('');
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de l\'envoi');
    },
  });

  const updateTeamsLinkMutation = trpc.admin.updateMasterclassTeamsLink.useMutation({
    onSuccess: () => {
      toast.success('Lien Teams mis à jour');
      setShowTeamsLinkModal(false);
      setTeamsLinkInput('');
      utils.admin.getMasterclasses.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la mise à jour');
    },
  });

  const addManualParticipantMutation = trpc.admin.addManualParticipant.useMutation({
    onSuccess: () => {
      toast.success('Participant ajouté avec succès');
      setShowAddParticipantModal(false);
      setParticipantData(initialParticipantData);
      utils.admin.getMasterclasses.invalidate();
      if (selectedMasterclassId) {
        utils.admin.getMasterclassRegistrants.invalidate({ masterclassId: selectedMasterclassId });
      }
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de l\'ajout');
    },
  });

  const handleOpenTeamsLinkModal = (mc: any) => {
    setSelectedMasterclassId(mc.id);
    setTeamsLinkInput(mc.teamsLink || '');
    setShowTeamsLinkModal(true);
  };

  const handleSaveTeamsLink = () => {
    if (!selectedMasterclassId) return;
    updateTeamsLinkMutation.mutate({
      id: selectedMasterclassId,
      teamsLink: teamsLinkInput || null,
    });
  };

  const handleViewRegistrants = (masterclassId: number) => {
    setSelectedMasterclassId(masterclassId);
    setShowRegistrants(true);
  };

  const handleOpenAddParticipant = (masterclassId: number) => {
    setSelectedMasterclassId(masterclassId);
    setShowAddParticipantModal(true);
  };

  const handleAddParticipant = () => {
    if (!selectedMasterclassId || !participantData.email || !participantData.firstName) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    addManualParticipantMutation.mutate({
      masterclassId: selectedMasterclassId,
      ...participantData,
    });
  };

  const handleCloseRegistrants = () => {
    setShowRegistrants(false);
    setSelectedMasterclassId(null);
    setSelectedParticipants([]);
    setSelectAll(false);
  };

  const handleEdit = (mc: any) => {
    const date = new Date(mc.date);
    setFormData({
      title: mc.title,
      description: mc.description || '',
      date: date.toISOString().split('T')[0],
      time: date.toTimeString().slice(0, 5),
      priceHt: mc.priceHt?.toString() || '39',
      placesTotal: mc.placesTotal || 20,
      teamsLink: mc.teamsLink || '',
      visible: mc.visible ?? 1,
    });
    setSelectedMasterclassId(mc.id);
    setIsEditOpen(true);
  };

  const handleCreate = () => {
    if (!formData.title || !formData.date || !formData.time) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const dateTime = new Date(`${formData.date}T${formData.time}`);
    createMutation.mutate({
      title: formData.title,
      description: formData.description || undefined,
      date: dateTime.toISOString(),
      priceHt: formData.priceHt,
      placesTotal: formData.placesTotal,
      teamsLink: formData.teamsLink || undefined,
      visible: formData.visible,
    });
  };

  const handleUpdate = () => {
    if (!selectedMasterclassId) return;

    const dateTime = formData.date && formData.time 
      ? new Date(`${formData.date}T${formData.time}`).toISOString()
      : undefined;

    updateMutation.mutate({
      id: selectedMasterclassId,
      title: formData.title,
      description: formData.description,
      date: dateTime,
      priceHt: formData.priceHt,
      placesTotal: formData.placesTotal,
      teamsLink: formData.teamsLink,
      visible: formData.visible,
    });
  };

  const handleToggleVisibility = (id: number) => {
    toggleVisibilityMutation.mutate({ id });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id });
  };

  const copyTeamsLink = (link: string) => {
    navigator.clipboard.writeText(link);
    toast.success('Lien Teams copié');
  };

  const handleDuplicate = (id: number) => {
    duplicateMutation.mutate({ id });
  };

  const handleOpenEmailModal = (masterclassId: number) => {
    const mc = masterclasses?.find((m) => m.id === masterclassId);
    setSelectedMasterclassId(masterclassId);
    
    if (mc) {
      const date = new Date(mc.date);
      const formattedDate = date.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      
      setEmailSubject(`Rappel : ${mc.title}`);
      setEmailMessage(`Bonjour,\n\nVous êtes inscrit(e) à la masterclass "${mc.title}" qui aura lieu le ${formattedDate}.\n\n${mc.teamsLink ? `Lien pour rejoindre la session :\n${mc.teamsLink}\n\n` : ''}Nous avons hâte de vous retrouver !\n\nCordialement,\nHigh Level Business`);
    }
    
    setShowEmailModal(true);
  };

  const handleSendBulkEmail = () => {
    if (!selectedMasterclassId || !emailSubject || !emailMessage) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    sendBulkEmailMutation.mutate({
      masterclassId: selectedMasterclassId,
      subject: emailSubject,
      message: emailMessage,
      selectedIds: selectedParticipants.length > 0 ? selectedParticipants : undefined,
    });
  };

  const handleToggleParticipant = (id: number) => {
    setSelectedParticipants(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleSelectAllParticipants = () => {
    if (selectAll) {
      setSelectedParticipants([]);
    } else {
      setSelectedParticipants(registrants?.map(r => r.id) || []);
    }
    setSelectAll(!selectAll);
  };

  const selectedMasterclass = masterclasses?.find((mc) => mc.id === selectedMasterclassId);

  const MasterclassForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium">Titre *</label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Titre de la masterclass"
        />
      </div>
      <div>
        <label className="text-sm font-medium">Description</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Description de la masterclass"
          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Date *</label>
          <Input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Heure *</label>
          <Input
            type="time"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Prix HT (€)</label>
          <Input
            type="number"
            value={formData.priceHt}
            onChange={(e) => setFormData({ ...formData, priceHt: e.target.value })}
            min="0"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Places totales</label>
          <Input
            type="number"
            value={formData.placesTotal}
            onChange={(e) => setFormData({ ...formData, placesTotal: parseInt(e.target.value) })}
            min="1"
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">Lien Teams (optionnel)</label>
        <Input
          value={formData.teamsLink}
          onChange={(e) => setFormData({ ...formData, teamsLink: e.target.value })}
          placeholder="https://teams.microsoft.com/l/meetup-join/..."
        />
      </div>
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="visible"
          checked={formData.visible === 1}
          onChange={(e) => setFormData({ ...formData, visible: e.target.checked ? 1 : 0 })}
          className="w-4 h-4 rounded border-slate-300"
        />
        <label htmlFor="visible" className="text-sm font-medium">Visible sur le site</label>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => isEdit ? setIsEditOpen(false) : setIsCreateOpen(false)}>
          Annuler
        </Button>
        <Button onClick={isEdit ? handleUpdate : handleCreate} disabled={createMutation.isPending || updateMutation.isPending}>
          {isEdit ? (updateMutation.isPending ? 'Mise à jour...' : 'Mettre à jour') : (createMutation.isPending ? 'Création...' : 'Créer')}
        </Button>
      </div>
    </div>
  );

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Gestion des Masterclass</h1>
        <Button onClick={() => setIsCreateOpen(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus size={20} className="mr-2" /> Ajouter une Masterclass
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">Chargement des masterclass...</div>
          ) : masterclasses && masterclasses.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-slate-700">
                <thead className="border-b-2 border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Titre</th>
                    <th className="py-3 px-4 font-semibold">Date</th>
                    <th className="py-3 px-4 font-semibold">Heure</th>
                    <th className="py-3 px-4 font-semibold">Prix</th>
                    <th className="py-3 px-4 font-semibold">Inscrits</th>
                    <th className="py-3 px-4 font-semibold">Teams</th>
                    <th className="py-3 px-4 font-semibold">Visible</th>
                    <th className="py-3 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {masterclasses.map((mc) => {
                    const masterclassDate = new Date(mc.date);
                    const formattedDate = masterclassDate.toLocaleDateString('fr-FR');
                    const formattedTime = masterclassDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

                    return (
                      <tr key={mc.id} className="border-b border-slate-100 last:border-b-0">
                        <td className="py-3 px-4 font-medium">{mc.title}</td>
                        <td className="py-3 px-4">{formattedDate}</td>
                        <td className="py-3 px-4">{formattedTime}</td>
                        <td className="py-3 px-4">{mc.priceHt} €</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleViewRegistrants(mc.id)}
                              className={`px-2 py-1 rounded text-xs font-semibold hover:opacity-80 transition-opacity ${getParticipationBgColor(
                                mc.registrationCount
                              )} ${getParticipationColor(mc.registrationCount)}`}
                              title="Voir les inscrits"
                            >
                              {mc.registrationCount} / {mc.placesTotal}
                            </button>
                            <button
                              onClick={() => handleOpenAddParticipant(mc.id)}
                              className="p-1 hover:bg-slate-200 rounded"
                              title="Ajouter un participant"
                            >
                              <UserPlus size={18} className="text-slate-600" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            {mc.teamsLink ? (
                              <>
                                <a
                                  href={mc.teamsLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 hover:bg-slate-200 rounded"
                                  title="Ouvrir le lien Teams"
                                >
                                  <ExternalLink size={18} className="text-blue-600" />
                                </a>
                                <button
                                  onClick={() => copyTeamsLink(mc.teamsLink!)}
                                  className="p-1 hover:bg-slate-200 rounded"
                                  title="Copier le lien Teams"
                                >
                                  <Copy size={18} className="text-slate-600" />
                                </button>
                                <button
                                  onClick={() => handleOpenTeamsLinkModal(mc)}
                                  className="p-1 hover:bg-slate-200 rounded"
                                  title="Modifier le lien Teams"
                                >
                                  <Pencil size={18} className="text-orange-600" />
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => handleOpenTeamsLinkModal(mc)}
                                className="p-1 hover:bg-slate-200 rounded"
                                title="Ajouter un lien Teams"
                              >
                                <Plus size={18} className="text-green-600" />
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => handleToggleVisibility(mc.id)}
                            className="p-1 hover:bg-slate-200 rounded"
                            disabled={toggleVisibilityMutation.isPending}
                          >
                            {mc.visible === 1 ? (
                              <Eye size={18} className="text-green-600" />
                            ) : (
                              <EyeOff size={18} className="text-slate-400" />
                            )}
                          </button>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleEdit(mc)}
                              className="p-1 hover:bg-slate-200 rounded"
                              title="Modifier"
                            >
                              <Edit2 size={16} className="text-blue-600" />
                            </button>
                            <button
                              onClick={() => handleDuplicate(mc.id)}
                              className="p-1 hover:bg-slate-200 rounded"
                              title="Dupliquer"
                              disabled={duplicateMutation.isPending}
                            >
                              <CopyPlus size={16} className="text-purple-600" />
                            </button>
                            <button
                              onClick={() => handleOpenEmailModal(mc.id)}
                              className="p-1 hover:bg-slate-200 rounded"
                              title="Envoyer un email aux inscrits"
                            >
                              <Mail size={16} className="text-green-600" />
                            </button>
                            {deleteConfirmId === mc.id ? (
                              <div className="flex gap-1">
                                <button
                                  onClick={() => handleDelete(mc.id)}
                                  className="p-1 bg-red-100 hover:bg-red-200 rounded text-xs text-red-600"
                                  disabled={deleteMutation.isPending}
                                >
                                  Confirmer
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="p-1 hover:bg-slate-200 rounded"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeleteConfirmId(mc.id)}
                                className="p-1 hover:bg-slate-200 rounded"
                                title="Supprimer"
                              >
                                <Trash2 size={16} className="text-red-600" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">Aucune masterclass</div>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouvelle Masterclass</DialogTitle>
            <DialogDescription>Remplissez les informations ci-dessous</DialogDescription>
          </DialogHeader>
          <MasterclassForm />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Modifier la Masterclass</DialogTitle>
            <DialogDescription>Modifiez les informations ci-dessous</DialogDescription>
          </DialogHeader>
          <MasterclassForm isEdit />
        </DialogContent>
      </Dialog>

      {/* Registrants Modal */}
      <Dialog open={showRegistrants} onOpenChange={handleCloseRegistrants}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Inscrits - {selectedMasterclass?.title}</DialogTitle>
            <DialogDescription>
              {selectedMasterclass?.registrationCount || 0} participant(s) inscrit(s)
              {selectedMasterclass?.teamsLink && (
                <a
                  href={selectedMasterclass.teamsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-4 text-blue-600 hover:underline inline-flex items-center gap-1"
                >
                  <ExternalLink size={14} />
                  Ouvrir Teams
                </a>
              )}
            </DialogDescription>
          </DialogHeader>
          {registrants && registrants.length > 0 && (
            <div className="flex items-center justify-between mb-4 p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selectAll}
                  onChange={handleSelectAllParticipants}
                  className="w-4 h-4 rounded border-slate-300"
                />
                <span className="text-sm text-slate-600">
                  {selectedParticipants.length > 0 
                    ? `${selectedParticipants.length} sélectionné(s)`
                    : 'Tout sélectionner'}
                </span>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  if (selectedMasterclassId) {
                    handleOpenEmailModal(selectedMasterclassId);
                  }
                }}
                disabled={selectedParticipants.length === 0}
                className="bg-green-600 hover:bg-green-700"
              >
                <Mail size={14} className="mr-2" />
                Envoyer email ({selectedParticipants.length || 'tous'})
              </Button>
            </div>
          )}
          {registrantsLoading ? (
            <div className="text-center py-8 text-slate-500">Chargement...</div>
          ) : registrants && registrants.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-slate-50">
                  <tr>
                    <th className="text-left py-2 px-3 font-semibold w-8"></th>
                    <th className="text-left py-2 px-3 font-semibold">Nom</th>
                    <th className="text-left py-2 px-3 font-semibold">Email</th>
                    <th className="text-left py-2 px-3 font-semibold">Téléphone</th>
                    <th className="text-left py-2 px-3 font-semibold">Entreprise</th>
                    <th className="text-left py-2 px-3 font-semibold">Participations</th>
                    <th className="text-left py-2 px-3 font-semibold">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {registrants.map((reg) => (
                    <tr key={reg.id} className={`border-b hover:bg-slate-50 ${selectedParticipants.includes(reg.id) ? 'bg-blue-50' : ''}`}>
                      <td className="py-2 px-3">
                        <input
                          type="checkbox"
                          checked={selectedParticipants.includes(reg.id)}
                          onChange={() => handleToggleParticipant(reg.id)}
                          className="w-4 h-4 rounded border-slate-300"
                        />
                      </td>
                      <td className="py-2 px-3 font-medium">
                        {reg.firstName} {reg.lastName}
                      </td>
                      <td className="py-2 px-3">{reg.email}</td>
                      <td className="py-2 px-3">{reg.phone || '-'}
                      </td>
                      <td className="py-2 px-3">{reg.companyType || '-'}
                      </td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${getParticipationBgColor(
                            reg.participationCount
                          )} ${getParticipationColor(reg.participationCount)}`}
                        >
                          {reg.participationCount}
                          {reg.participationCount === 1 ? 'ère' : 'ème'}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          reg.status === 'confirmed' || reg.status === 'paid'
                            ? 'bg-green-100 text-green-700'
                            : reg.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {reg.status === 'confirmed' || reg.status === 'paid' ? 'Confirmé' :
                           reg.status === 'pending' ? 'En attente' : reg.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">Aucun inscrit</div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Participant Modal */}
      <Dialog open={showAddParticipantModal} onOpenChange={setShowAddParticipantModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Ajouter un participant manuellement</DialogTitle>
            <DialogDescription>
              Inscrire une personne à la masterclass : <strong>{selectedMasterclass?.title}</strong>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Prénom *</label>
                <Input
                  value={participantData.firstName}
                  onChange={(e) => setParticipantData({ ...participantData, firstName: e.target.value })}
                  placeholder="Prénom"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Nom</label>
                <Input
                  value={participantData.lastName}
                  onChange={(e) => setParticipantData({ ...participantData, lastName: e.target.value })}
                  placeholder="Nom"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Email *</label>
              <Input
                type="email"
                value={participantData.email}
                onChange={(e) => setParticipantData({ ...participantData, email: e.target.value })}
                placeholder="email@exemple.com"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Téléphone</label>
              <Input
                value={participantData.phone}
                onChange={(e) => setParticipantData({ ...participantData, phone: e.target.value })}
                placeholder="06..."
              />
            </div>
            <div>
              <label className="text-sm font-medium">Type d'entreprise</label>
              <Input
                value={participantData.companyType}
                onChange={(e) => setParticipantData({ ...participantData, companyType: e.target.value })}
                placeholder="EI, SASU, EURL..."
              />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setShowAddParticipantModal(false)}>
                Annuler
              </Button>
              <Button 
                onClick={handleAddParticipant} 
                disabled={addManualParticipantMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {addManualParticipantMutation.isPending ? 'Ajout...' : 'Ajouter le participant'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Teams Link Modal */}
      <Dialog open={showTeamsLinkModal} onOpenChange={(open) => {
        setShowTeamsLinkModal(open);
        if (!open) {
          setTeamsLinkInput('');
          setSelectedMasterclassId(null);
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link className="w-5 h-5 text-blue-600" />
              {teamsLinkInput ? 'Modifier le lien Teams' : 'Ajouter un lien Teams'}
            </DialogTitle>
            <DialogDescription>
              Collez le lien de la réunion Teams pour cette masterclass
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium mb-1">Lien Teams</label>
              <Input
                value={teamsLinkInput}
                onChange={(e) => setTeamsLinkInput(e.target.value)}
                placeholder="https://teams.microsoft.com/l/meetup-join/..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowTeamsLinkModal(false)}
              >
                Annuler
              </Button>
              <Button
                onClick={handleSaveTeamsLink}
                disabled={updateTeamsLinkMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {updateTeamsLinkMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Email Modal */}
      <Dialog open={showEmailModal} onOpenChange={(open) => {
        setShowEmailModal(open);
        if (!open) {
          setEmailSubject('');
          setEmailMessage('');
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-green-600" />
              Envoyer un email aux inscrits
            </DialogTitle>
            <DialogDescription>
              {selectedMasterclass && (
                <span>
                  Masterclass : <strong>{selectedMasterclass.title}</strong>
                  <br />
                  <span className="text-sm text-slate-500">
                    {selectedMasterclass.registrationCount || 0} inscrit(s)
                  </span>
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4 flex-grow flex flex-col">
            <div>
              <label className="block text-sm font-medium mb-1">Objet de l'email</label>
              <Input
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Ex: Information importante concernant la masterclass"
              />
            </div>
            <div className="flex-grow flex flex-col">
              <label className="block text-sm font-medium mb-1">Message</label>
              <div className="flex-grow overflow-y-auto pr-2">
                <textarea
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  placeholder="Votre message..."
                  className="w-full h-full min-h-[200px] px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Le lien Teams sera automatiquement inclus si disponible.
              </p>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button
                variant="outline"
                onClick={() => setShowEmailModal(false)}
              >
                Annuler
              </Button>
              <Button
                onClick={handleSendBulkEmail}
                disabled={sendBulkEmailMutation.isPending || !emailSubject || !emailMessage}
                className="bg-green-600 hover:bg-green-700"
              >
                {sendBulkEmailMutation.isPending ? (
                  'Envoi en cours...'
                ) : (
                  <>
                    <Send size={16} className="mr-2" />
                    Envoyer
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
