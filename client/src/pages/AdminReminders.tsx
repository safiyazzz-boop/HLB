import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { Clock, Plus, Trash2, CheckCircle, Send, AlertCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

const REMINDER_TYPES = [
  { value: 'masterclass_24h', label: 'Rappel Masterclass (24h avant)' },
  { value: 'masterclass_1h', label: 'Rappel Masterclass (1h avant)' },
  { value: 'appointment_24h', label: 'Rappel Rendez-vous (24h avant)' },
  { value: 'ebook_followup', label: 'Suivi Ebook' },
  { value: 'payment_reminder', label: 'Rappel de paiement' },
  { value: 'custom', label: 'Personnalisé' },
];

export default function AdminReminders() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newReminder, setNewReminder] = useState({
    prospectId: 0,
    type: 'masterclass_24h',
    scheduledAt: '',
    message: '',
  });

  const utils = trpc.useUtils();
  const { data: reminders = [], isLoading } = trpc.admin.getReminders.useQuery({
    status: statusFilter || undefined,
  });
  const { data: prospectsData } = trpc.admin.getProspects.useQuery({ page: 1, limit: 1000 });
  const prospects = prospectsData?.data || [];

  const createMutation = trpc.admin.createReminder.useMutation({
    onSuccess: () => {
      toast.success('Rappel créé avec succès');
      setIsCreateOpen(false);
      setNewReminder({ prospectId: 0, type: 'masterclass_24h', scheduledAt: '', message: '' });
      utils.admin.getReminders.invalidate();
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const deleteMutation = trpc.admin.deleteReminder.useMutation({
    onSuccess: () => {
      toast.success('Rappel supprimé');
      utils.admin.getReminders.invalidate();
    },
  });

  const markSentMutation = trpc.admin.markReminderSent.useMutation({
    onSuccess: () => {
      toast.success('Rappel marqué comme envoyé');
      utils.admin.getReminders.invalidate();
    },
  });

  const handleCreate = () => {
    if (!newReminder.prospectId || !newReminder.scheduledAt) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    createMutation.mutate(newReminder);
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTypeLabel = (type: string) => {
    const found = REMINDER_TYPES.find((t) => t.value === type);
    return found?.label || type;
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'sent':
        return 'bg-green-100 text-green-700';
      case 'failed':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle size={14} />;
      case 'failed':
        return <AlertCircle size={14} />;
      default:
        return <Clock size={14} />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'sent':
        return 'Envoyé';
      case 'failed':
        return 'Échoué';
      default:
        return 'En attente';
    }
  };

  // Stats
  const pendingCount = reminders.filter((r) => r.status === 'pending').length;
  const sentCount = reminders.filter((r) => r.status === 'sent').length;

  return (
    <AdminLayout currentPage="reminders">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600">Total des rappels</p>
              <p className="text-2xl font-bold">{reminders.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600">En attente</p>
              <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600">Envoyés</p>
              <p className="text-2xl font-bold text-green-600">{sentCount}</p>
            </CardContent>
          </Card>
        </div>

        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex gap-3">
            <select
              className="p-2 border rounded-lg"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Tous les statuts</option>
              <option value="pending">En attente</option>
              <option value="sent">Envoyés</option>
              <option value="failed">Échoués</option>
            </select>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus size={18} className="mr-2" />
                Créer un Rappel
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Créer un Nouveau Rappel</DialogTitle>
                <DialogDescription>Configurez les détails du rappel</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Destinataire *</label>
                  <select
                    className="w-full p-2 border rounded-lg"
                    value={newReminder.prospectId}
                    onChange={(e) =>
                      setNewReminder({ ...newReminder, prospectId: parseInt(e.target.value) })
                    }
                  >
                    <option value={0}>Sélectionner un prospect</option>
                    {prospects.map((prospect) => (
                      <option key={prospect.id} value={prospect.id}>
                        {prospect.email} {prospect.firstName || prospect.lastName ? `(${[prospect.firstName, prospect.lastName].filter(Boolean).join(' ')})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Type de Rappel</label>
                  <select
                    className="w-full p-2 border rounded-lg"
                    value={newReminder.type}
                    onChange={(e) => setNewReminder({ ...newReminder, type: e.target.value })}
                  >
                    {REMINDER_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Date et Heure Programmées *</label>
                  <Input
                    type="datetime-local"
                    value={newReminder.scheduledAt}
                    onChange={(e) => setNewReminder({ ...newReminder, scheduledAt: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Message (optionnel)</label>
                  <textarea
                    className="w-full p-2 border rounded-lg"
                    rows={4}
                    placeholder="Message personnalisé du rappel"
                    value={newReminder.message}
                    onChange={(e) => setNewReminder({ ...newReminder, message: e.target.value })}
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={handleCreate}
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? 'Création...' : 'Créer le Rappel'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Reminders Table */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des Rappels</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-slate-500">Chargement...</div>
            ) : reminders.length === 0 ? (
              <div className="text-center py-8 text-slate-500">Aucun rappel trouvé</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b bg-slate-50">
                    <tr>
                      <th className="text-left py-3 px-4 font-semibold">Type</th>
                      <th className="text-left py-3 px-4 font-semibold">Destinataire</th>
                      <th className="text-left py-3 px-4 font-semibold">Programmé</th>
                      <th className="text-left py-3 px-4 font-semibold">Envoyé</th>
                      <th className="text-left py-3 px-4 font-semibold">Statut</th>
                      <th className="text-left py-3 px-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reminders.map((reminder: any) => (
                      <tr key={reminder.id} className="border-b hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium">{getTypeLabel(reminder.type)}</td>
                        <td className="py-3 px-4">
                          <div>
                            <p>{reminder.prospectEmail}</p>
                            {reminder.prospectName && (
                              <p className="text-xs text-slate-500">{reminder.prospectName}</p>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">{formatDate(reminder.scheduledAt)}</td>
                        <td className="py-3 px-4">{formatDate(reminder.sentAt)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit ${getStatusStyle(
                              reminder.status || 'pending'
                            )}`}
                          >
                            {getStatusIcon(reminder.status || 'pending')}
                            {getStatusLabel(reminder.status || 'pending')}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-1">
                            {reminder.status === 'pending' && (
                              <button
                                onClick={() => markSentMutation.mutate({ id: reminder.id })}
                                className="p-1 hover:bg-green-100 rounded"
                                title="Marquer comme envoyé"
                              >
                                <Send size={16} className="text-green-600" />
                              </button>
                            )}
                            <button
                              onClick={() => {
                                if (confirm('Supprimer ce rappel ?')) {
                                  deleteMutation.mutate({ id: reminder.id });
                                }
                              }}
                              className="p-1 hover:bg-red-100 rounded"
                            >
                              <Trash2 size={16} className="text-red-600" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
