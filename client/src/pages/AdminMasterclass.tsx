import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit2, Trash2, Eye, EyeOff, Plus, Users, X, Copy, ExternalLink, CopyPlus, Mail, Send, Link, Pencil, UserPlus, Eye as PreviewIcon } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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

export default function AdminMasterclass() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [showRegistrants, setShowRegistrants] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showManualRegisterModal, setShowManualRegisterModal] = useState(false);
  const [selectedMasterclassId, setSelectedMasterclassId] = useState<number | null>(null);
  const [formData, setFormData] = useState<MasterclassFormData>(initialFormData);
  const [manualRegisterData, setManualRegisterData] = useState({ firstName: '', lastName: '', email: '' });
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [registrantToDelete, setRegistrantToDelete] = useState<number | null>(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showTeamsLinkModal, setShowTeamsLinkModal] = useState(false);
  const [teamsLinkInput, setTeamsLinkInput] = useState('');
  const [showEmailPreview, setShowEmailPreview] = useState(false);

  const utils = trpc.useUtils();
  const { data: masterclasses, isLoading } = trpc.admin.getMasterclasses.useQuery();
  const { data: registrants, isLoading: registrantsLoading } = trpc.admin.getMasterclassRegistrants.useQuery(
    { masterclassId: selectedMasterclassId || 0 },
    { enabled: !!selectedMasterclassId && showRegistrants }
  );

  const copyTeamsLink = (link: string) => {
    navigator.clipboard.writeText(link);
    toast.success("Lien copié !");
  };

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

  const registerParticipantMutation = trpc.admin.registerParticipant.useMutation({
    onSuccess: () => {
      toast.success('Participant ajouté avec succès');
      setShowManualRegisterModal(false);
      setManualRegisterData({ firstName: '', lastName: '', email: '' });
      utils.admin.getMasterclasses.invalidate();
      if (showRegistrants) utils.admin.getMasterclassRegistrants.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de l\'ajout');
    },
  });

  const deleteRegistrantMutation = trpc.admin.deleteMasterclassRegistrant.useMutation({
    onSuccess: () => {
      toast.success('Participant supprimé');
      setRegistrantToDelete(null);
      utils.admin.getMasterclasses.invalidate();
      if (showRegistrants) utils.admin.getMasterclassRegistrants.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la suppression');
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

  const handleDuplicate = (id: number) => {
    duplicateMutation.mutate({ id });
  };

  const handleOpenEmailModal = (masterclassId: number) => {
    const mc = masterclasses?.find((m) => m.id === masterclassId);
    setSelectedMasterclassId(masterclassId);
    
    if (mc) {
      setEmailSubject(`Confirmation d'inscription : ${mc.title}`);
      setEmailMessage(`Bonjour {{firstName}},\n\nMerci pour votre inscription à la masterclass\n« ${mc.title} ».\n\n📅 Date : {{date}}\n⏰ Horaire : de {{time}} à 11h30 (UTC-4, heure de Martinique)\n\n👉 Lien pour rejoindre la masterclass :\n{{teamsLink}}\n\nJe me réjouis de vous retrouver pour ce temps d’échange et de vous accompagner dans votre réflexion stratégique autour du choix de structure juridique.\n\nÀ très bientôt,\n\nBien cordialement,\n\nSamantha\nHigh Level Business`);
    }
    
    setShowEmailModal(true);
  };

  const handleSendBulkEmail = () => {
    if (!selectedMasterclassId || !emailSubject || !emailMessage) return;
    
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
    } else if (registrants) {
      setSelectedParticipants(registrants.map(r => r.id));
    }
    setSelectAll(!selectAll);
  };

  const handleOpenManualRegister = (id: number) => {
    setSelectedMasterclassId(id);
    setShowManualRegisterModal(true);
  };

  const handleManualRegister = () => {
    if (!selectedMasterclassId || !manualRegisterData.firstName || !manualRegisterData.lastName || !manualRegisterData.email) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    registerParticipantMutation.mutate({
      masterclassId: selectedMasterclassId,
      ...manualRegisterData
    });
  };

  const handleDeleteRegistrant = (id: number) => {
    deleteRegistrantMutation.mutate({ id });
  };

  const selectedMasterclass = masterclasses?.find(m => m.id === selectedMasterclassId);

  const MasterclassForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="space-y-4 mt-4">
      <div>
        <label className="block text-sm font-medium mb-1">Titre *</label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Titre de la masterclass"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full h-24 px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          placeholder="Description..."
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Date *</label>
          <Input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Heure *</label>
          <Input
            type="time"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Prix HT (€)</label>
          <Input
            type="number"
            value={formData.priceHt}
            onChange={(e) => setFormData({ ...formData, priceHt: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Places totales</label>
          <Input
            type="number"
            value={formData.placesTotal}
            onChange={(e) => setFormData({ ...formData, placesTotal: parseInt(e.target.value) })}
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Lien Teams</label>
        <Input
          value={formData.teamsLink}
          onChange={(e) => setFormData({ ...formData, teamsLink: e.target.value })}
          placeholder="https://teams.microsoft.com/..."
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={() => (isEdit ? setIsEditOpen(false) : setIsCreateOpen(false))}>
          Annuler
        </Button>
        <Button
          onClick={isEdit ? handleUpdate : handleCreate}
          disabled={createMutation.isPending || updateMutation.isPending}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {isEdit ? 'Mettre à jour' : 'Créer la masterclass'}
        </Button>
      </div>
    </div>
  );

  const renderEmailPreview = () => {
    if (!selectedMasterclass) return null;
    
    const date = new Date(selectedMasterclass.date);
    const formattedDate = date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const formattedTime = date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const previewMessage = emailMessage
      .replace(/{{firstName}}/g, '<strong>Prénom</strong>')
      .replace(/{{title}}/g, `<strong>${selectedMasterclass.title}</strong>`)
      .replace(/{{date}}/g, `<strong>${formattedDate}</strong>`)
      .replace(/{{time}}/g, `<strong>${formattedTime}</strong>`)
      .replace(/{{teamsLink}}/g, selectedMasterclass.teamsLink ? `<a href="${selectedMasterclass.teamsLink}" style="color: #0055A5; text-decoration: underline;">Lien Teams</a>` : '<strong>[Lien Teams]</strong>')
      .replace(/\n/g, '<br>');

    return (
      <div className="bg-slate-100 p-4 rounded-lg border border-slate-200 max-h-[500px] overflow-y-auto">
        <div style={{
          fontFamily: 'sans-serif',
          maxWidth: '600px',
          margin: '0 auto',
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          overflow: 'hidden',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
        }}>
          <div style={{ backgroundColor: '#ffffff', padding: '20px', textAlign: 'center', borderBottom: '1px solid #f0f0f0' }}>
            <img src="https://highlevel.business/logo-full.png" alt="Logo" style={{ maxWidth: '150px', margin: '0 auto', display: 'block' }} />
            <h2 style={{ color: '#0055A5', fontSize: '18px', margin: '15px 0 0' }}>Confirmation d'inscription</h2>
          </div>
          <div style={{ padding: '30px', color: '#333', fontSize: '15px', lineHeight: '1.6' }}>
            <div dangerouslySetInnerHTML={{ __html: previewMessage }} />
            {selectedMasterclass.teamsLink && (
              <div style={{ textAlign: 'center', margin: '30px 0' }}>
                <a href={selectedMasterclass.teamsLink} style={{
                  backgroundColor: '#0055A5',
                  color: '#ffffff',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  display: 'inline-block'
                }}>
                  Rejoindre la session Teams
                </a>
              </div>
            )}
          </div>
          <div style={{ backgroundColor: '#0a1628', color: '#ffffff', padding: '20px', textAlign: 'center', fontSize: '12px' }}>
            <p>© 2026 High Level Business. Tous droits réservés.</p>
            <p><a href="https://highlevel.business" style={{ color: '#00c4ea' }}>www.highlevel.business</a></p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <AdminLayout currentPage="masterclass">
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-slate-800">Gestion des Masterclass</h1>
          <Button onClick={() => setIsCreateOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" /> Ajouter une Masterclass
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            {!isLoading ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b text-slate-600 font-medium">
                    <tr>
                      <th className="py-3 px-4">Titre</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Heure</th>
                      <th className="py-3 px-4">Prix</th>
                      <th className="py-3 px-4">Inscrits</th>
                      <th className="py-3 px-4">Teams</th>
                      <th className="py-3 px-4">Visible</th>
                      <th className="py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {masterclasses?.map((mc) => {
                      const date = new Date(mc.date);
                      return (
                        <tr key={mc.id} className="hover:bg-slate-50 transition">
                          <td className="py-3 px-4 font-medium text-slate-800">{mc.title}</td>
                          <td className="py-3 px-4">{date.toLocaleDateString('fr-FR')}</td>
                          <td className="py-3 px-4">{date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</td>
                          <td className="py-3 px-4">€{mc.priceHt}</td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleViewRegistrants(mc.id)}
                              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold transition ${getParticipationBgColor(
                                mc.registrationCount || 0
                              )} ${getParticipationColor(mc.registrationCount || 0)}`}
                            >
                              <Users size={14} />
                              {mc.registrationCount || 0} / {mc.placesTotal}
                            </button>
                          </td>
                          <td className="py-3 px-4">
                            {mc.teamsLink ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => copyTeamsLink(mc.teamsLink!)}
                                  className="p-1 hover:bg-slate-200 rounded text-blue-600"
                                  title="Copier le lien"
                                >
                                  <Link size={16} />
                                </button>
                                <button
                                  onClick={() => handleOpenTeamsLinkModal(mc)}
                                  className="p-1 hover:bg-slate-200 rounded text-slate-500"
                                  title="Modifier le lien"
                                >
                                  <Pencil size={14} />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleOpenTeamsLinkModal(mc)}
                                className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                              >
                                <Plus size={12} /> Ajouter
                              </button>
                            )}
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
                                onClick={() => handleOpenManualRegister(mc.id)}
                                className="p-1 hover:bg-slate-200 rounded"
                                title="Ajouter un inscrit manuellement"
                              >
                                <UserPlus size={16} className="text-blue-500" />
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

        {/* Manual Register Modal */}
        <Dialog open={showManualRegisterModal} onOpenChange={setShowManualRegisterModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" />
                Ajouter un inscrit manuellement
              </DialogTitle>
              <DialogDescription>
                Inscrire une personne à la masterclass : <strong>{selectedMasterclass?.title}</strong>
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Prénom *</label>
                  <Input
                    value={manualRegisterData.firstName}
                    onChange={(e) => setManualRegisterData({ ...manualRegisterData, firstName: e.target.value })}
                    placeholder="Prénom"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Nom *</label>
                  <Input
                    value={manualRegisterData.lastName}
                    onChange={(e) => setManualRegisterData({ ...manualRegisterData, lastName: e.target.value })}
                    placeholder="Nom"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email *</label>
                <Input
                  type="email"
                  value={manualRegisterData.email}
                  onChange={(e) => setManualRegisterData({ ...manualRegisterData, email: e.target.value })}
                  placeholder="email@exemple.com"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setShowManualRegisterModal(false)}>
                  Annuler
                </Button>
                <Button
                  onClick={handleManualRegister}
                  disabled={registerParticipantMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {registerParticipantMutation.isPending ? 'Ajout...' : 'Ajouter l\'inscrit'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Registrants Modal */}
        <Dialog open={showRegistrants} onOpenChange={handleCloseRegistrants}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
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
                      <th className="text-left py-2 px-3 font-semibold">Actions</th>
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
                        <td className="py-2 px-3">{reg.phone || '-'}</td>
                        <td className="py-2 px-3">{reg.companyType || '-'}</td>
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
                        <td className="py-2 px-3">
                          <button
                            onClick={() => setRegistrantToDelete(reg.id)}
                            className="p-1 hover:bg-red-50 rounded text-red-600"
                            title="Supprimer l'inscrit"
                          >
                            <Trash2 size={16} />
                          </button>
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

        {/* Delete Registrant Confirmation */}
        <AlertDialog open={!!registrantToDelete} onOpenChange={(open) => !open && setRegistrantToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Supprimer cet inscrit ?</AlertDialogTitle>
              <AlertDialogDescription>
                Cette action est irréversible. La personne sera retirée de la liste des participants.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => registrantToDelete && handleDeleteRegistrant(registrantToDelete)}
                className="bg-red-600 hover:bg-red-700"
              >
                Supprimer
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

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
            setShowEmailPreview(false);
          }
        }}>
          <DialogContent className="max-w-2xl">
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
                      {selectedParticipants.length > 0 
                        ? `${selectedParticipants.length} participant(s) sélectionné(s)`
                        : `${selectedMasterclass.registrationCount || 0} inscrit(s)`}
                    </span>
                  </span>
                )}
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-1 gap-6 mt-4">
              {!showEmailPreview ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Objet de l'email</label>
                    <Input
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      placeholder="Ex: Confirmation d'inscription"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 flex justify-between">
                      <span>Message</span>
                      <span className="text-xs text-slate-400">Variables: {"{{firstName}}"}, {"{{title}}"}, {"{{date}}"}, {"{{time}}"}, {"{{teamsLink}}"}</span>
                    </label>
                    <textarea
                      value={emailMessage}
                      onChange={(e) => setEmailMessage(e.target.value)}
                      placeholder="Votre message..."
                      className="w-full h-64 px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Aperçu du rendu final</label>
                  {renderEmailPreview()}
                </div>
              )}
              
              <div className="flex justify-between items-center pt-2">
                <Button
                  variant="ghost"
                  onClick={() => setShowEmailPreview(!showEmailPreview)}
                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                >
                  {showEmailPreview ? (
                    <>Modifier le texte</>
                  ) : (
                    <>
                      <PreviewIcon size={16} className="mr-2" />
                      Voir l'aperçu visuel
                    </>
                  )}
                </Button>
                
                <div className="flex gap-2">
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
                        Envoyer l'email
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
