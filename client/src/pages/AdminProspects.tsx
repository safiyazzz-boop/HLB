import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { Download, Plus, Edit2, Trash2, X, Check, Mail, Send } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

const SOURCES = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'contact', label: 'Formulaire Contact' },
  { value: 'ebook', label: 'Demande Ebook' },
  { value: 'masterclass', label: 'Inscription Masterclass' },
  { value: 'manual', label: 'Ajout manuel' },
  { value: 'other', label: 'Autre' },
];

const STATUSES = [
  { value: 'prospect', label: 'Prospect', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'qualified', label: 'Qualifié', color: 'bg-blue-100 text-blue-700' },
  { value: 'client', label: 'Client', color: 'bg-green-100 text-green-700' },
  { value: 'lost', label: 'Perdu', color: 'bg-red-100 text-red-700' },
];

interface FormData {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  company: string;
  industry: string;
  source: string;
  status: string;
  notes: string;
}

const initialFormData: FormData = {
  email: '',
  firstName: '',
  lastName: '',
  phone: '',
  company: '',
  industry: '',
  source: 'instagram',
  status: 'prospect',
  notes: '',
};

export default function AdminProspects() {
  const [page, setPage] = useState(1);
  const [selectedProspects, setSelectedProspects] = useState<number[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProspectId, setEditingProspectId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');

  const utils = trpc.useUtils();
  const { data: prospectsData, isLoading } = trpc.admin.getProspects.useQuery({
    page,
    limit: 20,
    status: statusFilter || undefined,
    source: sourceFilter || undefined,
  });

  const createProspectMutation = trpc.admin.createProspect.useMutation({
    onSuccess: () => {
      toast.success('Prospect créé avec succès');
      setFormData(initialFormData);
      setShowAddModal(false);
      utils.admin.getProspects.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la création');
    },
  });

  const updateProspectMutation = trpc.admin.updateProspect.useMutation({
    onSuccess: () => {
      toast.success('Prospect mis à jour');
      setFormData(initialFormData);
      setShowEditModal(false);
      setEditingProspectId(null);
      utils.admin.getProspects.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la mise à jour');
    },
  });

  const deleteProspectMutation = trpc.admin.deleteProspect.useMutation({
    onSuccess: () => {
      toast.success('Prospect supprimé');
      setDeleteConfirmId(null);
      utils.admin.getProspects.invalidate();
    },
    onError: () => {
      toast.error('Erreur lors de la suppression');
    },
  });

  const exportCSVMutation = trpc.admin.exportProspectsCSV.useMutation({
    onSuccess: (result) => {
      const blob = new Blob([result.csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Export réussi');
    },
    onError: () => {
      toast.error("Erreur lors de l'export");
    },
  });

  const handleSelectAll = () => {
    if (selectedProspects.length === (prospectsData?.data.length || 0)) {
      setSelectedProspects([]);
    } else {
      setSelectedProspects((prospectsData?.data || []).map((p) => p.id));
    }
  };

  const handleSelectProspect = (id: number) => {
    setSelectedProspects((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const sendEmailToProspectsMutation = trpc.admin.sendEmailToProspects.useMutation({
    onSuccess: (data) => {
      toast.success(`Email envoyé à ${data.sent} prospect(s)`);
      setShowEmailModal(false);
      setEmailSubject('');
      setEmailMessage('');
    },
    onError: (error) => {
      toast.error(error.message || "Erreur lors de l'envoi");
    },
  });

  const handleExportCSV = () => {
    if (selectedProspects.length === 0) {
      toast.error('Sélectionnez au moins un prospect');
      return;
    }
    exportCSVMutation.mutate({ prospectIds: selectedProspects });
  };

  const handleOpenEmailModal = () => {
    if (selectedProspects.length === 0) {
      toast.error('Sélectionnez au moins un prospect');
      return;
    }
    // Préformater l'email
    setEmailSubject('Information High Level Business');
    setEmailMessage('Bonjour,\n\n[Votre message ici]\n\nCordialement,\nHigh Level Business');
    setShowEmailModal(true);
  };

  const handleSendEmail = () => {
    if (!emailSubject || !emailMessage) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    sendEmailToProspectsMutation.mutate({
      prospectIds: selectedProspects,
      subject: emailSubject,
      message: emailMessage,
    });
  };

  const handleCreateProspect = async () => {
    if (!formData.email) {
      toast.error("L'email est requis");
      return;
    }
    createProspectMutation.mutate({
      email: formData.email,
      firstName: formData.firstName || undefined,
      lastName: formData.lastName || undefined,
      phone: formData.phone || undefined,
      company: formData.company || undefined,
      industry: formData.industry || undefined,
      source: formData.source,
    });
  };

  const handleEditProspect = (prospect: any) => {
    setFormData({
      email: prospect.email,
      firstName: prospect.firstName || '',
      lastName: prospect.lastName || '',
      phone: prospect.phone || '',
      company: prospect.company || '',
      industry: prospect.industry || '',
      source: prospect.source || 'manual',
      status: prospect.status || 'prospect',
      notes: prospect.notes || '',
    });
    setEditingProspectId(prospect.id);
    setShowEditModal(true);
  };

  const handleUpdateProspect = () => {
    if (!editingProspectId) return;
    updateProspectMutation.mutate({
      prospectId: editingProspectId,
      status: formData.status,
      notes: formData.notes,
    });
  };

  const handleDeleteProspect = (prospectId: number) => {
    deleteProspectMutation.mutate({ prospectId });
  };

  const prospects = prospectsData?.data || [];

  const getStatusStyle = (status: string) => {
    const found = STATUSES.find((s) => s.value === status);
    return found?.color || 'bg-slate-100 text-slate-700';
  };

  const getSourceLabel = (source: string) => {
    const found = SOURCES.find((s) => s.value === source);
    return found?.label || source;
  };

  const ProspectForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium">Email *</label>
        <Input
          placeholder="email@exemple.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          disabled={isEdit}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Prénom</label>
          <Input
            placeholder="Prénom"
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            disabled={isEdit}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Nom</label>
          <Input
            placeholder="Nom"
            value={formData.lastName}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            disabled={isEdit}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Téléphone</label>
          <Input
            placeholder="06 XX XX XX XX"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            disabled={isEdit}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Entreprise</label>
          <Input
            placeholder="Nom de l'entreprise"
            value={formData.company}
            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            disabled={isEdit}
          />
        </div>
      </div>
      {!isEdit && (
        <div>
          <label className="text-sm font-medium">Source</label>
          <select
            className="w-full p-2 border rounded-lg"
            value={formData.source}
            onChange={(e) => setFormData({ ...formData, source: e.target.value })}
          >
            {SOURCES.map((source) => (
              <option key={source.value} value={source.value}>
                {source.label}
              </option>
            ))}
          </select>
        </div>
      )}
      {isEdit && (
        <>
          <div>
            <label className="text-sm font-medium">Statut</label>
            <select
              className="w-full p-2 border rounded-lg"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Notes</label>
            <textarea
              className="w-full p-2 border rounded-lg min-h-[80px]"
              placeholder="Notes sur ce prospect..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
        </>
      )}
      <Button
        className="w-full"
        onClick={isEdit ? handleUpdateProspect : handleCreateProspect}
        disabled={createProspectMutation.isPending || updateProspectMutation.isPending}
      >
        {createProspectMutation.isPending || updateProspectMutation.isPending
          ? 'En cours...'
          : isEdit
          ? 'Mettre à jour'
          : 'Créer'}
      </Button>
    </div>
  );

  return (
    <AdminLayout currentPage="prospects">
      <div className="space-y-6">
        {/* Header with Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex flex-col md:flex-row gap-3 flex-1">
            <select
              className="p-2 border rounded-lg md:w-48"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Tous les statuts</option>
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
            <select
              className="p-2 border rounded-lg md:w-48"
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Toutes les sources</option>
              {SOURCES.map((source) => (
                <option key={source.value} value={source.value}>
                  {source.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <Button
              onClick={() => {
                setFormData(initialFormData);
                setShowAddModal(true);
              }}
              className="flex-1 md:flex-none"
            >
              <Plus size={18} className="mr-2" />
              Ajouter
            </Button>

            <Button
              onClick={handleExportCSV}
              disabled={selectedProspects.length === 0 || exportCSVMutation.isPending}
              variant="outline"
              className="flex-1 md:flex-none"
            >
              <Download size={18} className="mr-2" />
              Export CSV ({selectedProspects.length})
            </Button>

            <Button
              onClick={handleOpenEmailModal}
              disabled={selectedProspects.length === 0}
              className="flex-1 md:flex-none bg-green-600 hover:bg-green-700"
            >
              <Mail size={18} className="mr-2" />
              Envoyer email ({selectedProspects.length})
            </Button>
          </div>
        </div>

        {/* Prospects Table */}
        <Card>
          <CardHeader>
            <CardTitle>Prospects / Clients ({prospectsData?.total || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-slate-500">Chargement...</div>
            ) : prospects.length === 0 ? (
              <div className="text-center py-8 text-slate-500">Aucun prospect trouvé</div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-slate-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold">
                          <Checkbox
                            checked={selectedProspects.length === prospects.length && prospects.length > 0}
                            onChange={handleSelectAll}
                          />
                        </th>
                        <th className="text-left py-3 px-4 font-semibold">Email</th>
                        <th className="text-left py-3 px-4 font-semibold">Nom</th>
                        <th className="text-left py-3 px-4 font-semibold">Entreprise</th>
                        <th className="text-left py-3 px-4 font-semibold">Source</th>
                        <th className="text-left py-3 px-4 font-semibold">Statut</th>
                        <th className="text-left py-3 px-4 font-semibold">Date</th>
                        <th className="text-left py-3 px-4 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prospects.map((prospect) => (
                        <tr key={prospect.id} className="border-b hover:bg-slate-50">
                          <td className="py-3 px-4">
                            <Checkbox
                              checked={selectedProspects.includes(prospect.id)}
                              onChange={() => handleSelectProspect(prospect.id)}
                            />
                          </td>
                          <td className="py-3 px-4">{prospect.email}</td>
                          <td className="py-3 px-4">
                            {prospect.firstName || prospect.lastName
                              ? `${prospect.firstName || ''} ${prospect.lastName || ''}`.trim()
                              : '-'}
                          </td>
                          <td className="py-3 px-4">{prospect.company || '-'}</td>
                          <td className="py-3 px-4">
                            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-semibold">
                              {getSourceLabel(prospect.source || '')}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusStyle(prospect.status || 'prospect')}`}>
                              {STATUSES.find((s) => s.value === prospect.status)?.label || 'Prospect'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-500">
                            {prospect.createdAt
                              ? new Date(prospect.createdAt).toLocaleDateString('fr-FR')
                              : '-'}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditProspect(prospect)}
                                className="p-1 hover:bg-slate-200 rounded"
                              >
                                <Edit2 size={16} className="text-blue-600" />
                              </button>
                              {deleteConfirmId === prospect.id ? (
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => handleDeleteProspect(prospect.id)}
                                    className="p-1 bg-red-100 hover:bg-red-200 rounded"
                                    disabled={deleteProspectMutation.isPending}
                                  >
                                    <Check size={14} className="text-red-600" />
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
                                  onClick={() => setDeleteConfirmId(prospect.id)}
                                  className="p-1 hover:bg-slate-200 rounded"
                                >
                                  <Trash2 size={16} className="text-red-600" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <p className="text-sm text-slate-600">
                    Page {prospectsData?.page} sur {prospectsData?.pages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                    >
                      Précédent
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page + 1)}
                      disabled={page >= (prospectsData?.pages || 1)}
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Add Dialog */}
        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Ajouter un prospect</DialogTitle>
              <DialogDescription>
                Remplissez les informations du prospect (ex: demande Instagram)
              </DialogDescription>
            </DialogHeader>
            <ProspectForm />
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Modifier le prospect</DialogTitle>
              <DialogDescription>Mettez à jour le statut et les notes</DialogDescription>
            </DialogHeader>
            <ProspectForm isEdit />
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
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-green-600" />
                Envoyer un email
              </DialogTitle>
              <DialogDescription>
                {selectedProspects.length} prospect(s) sélectionné(s)
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <label className="block text-sm font-medium mb-1">Objet de l'email</label>
                <Input
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Ex: Information importante"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  placeholder="Votre message..."
                  className="w-full h-48 px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Vous pouvez modifier le message avant l'envoi.
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowEmailModal(false)}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleSendEmail}
                  disabled={sendEmailToProspectsMutation.isPending || !emailSubject || !emailMessage}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {sendEmailToProspectsMutation.isPending ? (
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
      </div>
    </AdminLayout>
  );
}
