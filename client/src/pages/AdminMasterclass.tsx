import { useState, useMemo, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { trpc } from '@/lib/trpc';
import { Edit2, Eye, EyeOff, Plus, Trash2, Link2, Mail, Users, ChevronDown, Check, X, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { zonedTimeToUtc, formatForDatetimeLocal } from '../../../shared/timezone';

function getUserTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function formatDate(date: Date, tz: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: tz,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

function formatTime(date: Date, tz: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

const EMAIL_TEMPLATES = {
  confirmation: {
    subject: 'Confirmation de votre inscription à la masterclass',
    message: 'Bonjour,\n\nMerci d\'avoir confirmé votre inscription à notre masterclass. Vous recevrez bientôt les détails de connexion et le lien Teams.\n\nÀ très bientôt !',
  },
  reminder: {
    subject: 'Rappel : Votre masterclass commence bientôt',
    message: 'Bonjour,\n\nVotre masterclass commence dans quelques heures. Préparez-vous et assurez-vous d\'avoir une bonne connexion internet.\n\nLe lien Teams vous sera envoyé 15 minutes avant le début.\n\nÀ bientôt !',
  },
  thanks: {
    subject: 'Merci d\'avoir participé à notre masterclass',
    message: 'Bonjour,\n\nMerci d\'avoir participé à notre masterclass ! Nous espérons que vous avez trouvé cela utile.\n\nN\'hésitez pas à nous contacter si vous avez des questions.\n\nCordialement,\nÉquipe High Level Business',
  },
};

interface EmailSenderCardProps {
  sessionId: number;
  getRegistrants: any;
  onClose: () => void;
  onSuccess: () => void;
}

function EmailSenderCard({ sessionId, getRegistrants, onClose, onSuccess }: EmailSenderCardProps) {
  const [templateType, setTemplateType] = useState<'confirmation' | 'reminder' | 'thanks' | 'custom'>('confirmation');
  const [subject, setSubject] = useState(EMAIL_TEMPLATES.confirmation.subject);
  const [message, setMessage] = useState(EMAIL_TEMPLATES.confirmation.message);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showPreview, setShowPreview] = useState(false);
  const sendEmail = trpc.admin.sendEmailToMasterclassRegistrants.useMutation();

  const registrantCount = getRegistrants.data?.length || 0;
  const selectedCount = selectedIds.size;

  const htmlPreview = `
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; background: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .header { text-align: center; padding-bottom: 20px; border-bottom: 2px solid #003366; margin-bottom: 20px; }
          .header h2 { color: #003366; margin: 0; }
          .content { padding: 20px 0; white-space: pre-wrap; word-wrap: break-word; }
          .footer { text-align: center; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>${subject}</h2>
          </div>
          <div class="content">${message}</div>
          <div class="footer">
            <p>© 2026 High Level Business. Tous droits réservés.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const handleSelectAll = () => {
    if (selectedIds.size === registrantCount) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set((getRegistrants.data || []).map((r: any) => r.id)));
    }
  };

  const handleTemplateChange = (type: 'confirmation' | 'reminder' | 'thanks' | 'custom') => {
    setTemplateType(type);
    if (type !== 'custom') {
      setSubject(EMAIL_TEMPLATES[type].subject);
      setMessage(EMAIL_TEMPLATES[type].message);
    }
  };

  const handleSendEmail = async () => {
    if (selectedIds.size === 0) {
      toast.error('Veuillez sélectionner au moins un destinataire');
      return;
    }
    if (!subject.trim() || !message.trim()) {
      toast.error('Le sujet et le message sont obligatoires');
      return;
    }

    try {
      await sendEmail.mutateAsync({
        sessionId,
        subject,
        message,
        selectedIds: Array.from(selectedIds),
      });
      toast.success(`Email envoyé à ${selectedIds.size} destinataire(s)`);
      onSuccess();
      onClose();
    } catch (error) {
      toast.error('Erreur lors de l\'envoi des emails');
    }
  };

  return (
    <Card className="border-2 border-blue-200 bg-blue-50">
      <CardHeader className="bg-blue-100 border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Envoyer des emails
          </CardTitle>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        {/* Template Selection */}
        <div>
          <label className="text-sm font-medium mb-2 block">Modèle d'email</label>
          <div className="grid grid-cols-2 gap-2">
            {(['confirmation', 'reminder', 'thanks', 'custom'] as const).map(type => (
              <button
                key={type}
                onClick={() => handleTemplateChange(type)}
                className={`p-2 rounded border-2 text-sm font-medium transition ${
                  templateType === type
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                {type === 'confirmation' && '✓ Confirmation'}
                {type === 'reminder' && '🔔 Rappel'}
                {type === 'thanks' && '🙏 Remerciement'}
                {type === 'custom' && '✏️ Personnalisé'}
              </button>
            ))}
          </div>
        </div>

        {/* Subject */}
        <div>
          <label className="text-sm font-medium">Sujet *</label>
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Sujet de l'email"
            className="mt-1"
          />
        </div>

        {/* Message */}
        <div>
          <label className="text-sm font-medium">Message *</label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Contenu du message"
            rows={5}
            className="mt-1 font-mono text-sm"
          />
        </div>

        {/* Preview Button */}
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
        >
          {showPreview ? '👁️ Masquer l\'aperçu' : '👁️ Voir l\'aperçu HTML'}
        </button>

        {/* HTML Preview */}
        {showPreview && (
          <div className="border-2 border-gray-200 rounded-lg p-3 bg-gray-50 max-h-96 overflow-y-auto">
            <iframe
              srcDoc={htmlPreview}
              className="w-full border-0 rounded"
              style={{ minHeight: '300px' }}
            />
          </div>
        )}

        {/* Recipient Selection */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium">
              Destinataires <span className="text-blue-600 font-bold">({selectedCount}/{registrantCount})</span>
            </label>
            <button
              onClick={handleSelectAll}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              {selectedIds.size === registrantCount ? '☐ Désélectionner tout' : '☑ Sélectionner tout'}
            </button>
          </div>
          <div className="border rounded-lg p-3 max-h-48 overflow-y-auto space-y-2 bg-white">
            {getRegistrants.isLoading ? (
              <p className="text-sm text-gray-500">Chargement...</p>
            ) : (getRegistrants.data || []).length > 0 ? (
              (getRegistrants.data || []).map((registrant: any) => (
                <label key={registrant.id} className="flex items-center gap-3 cursor-pointer hover:bg-blue-50 p-2 rounded transition">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(registrant.id)}
                    onChange={(e) => {
                      const newIds = new Set(selectedIds);
                      if (e.target.checked) {
                        newIds.add(registrant.id);
                      } else {
                        newIds.delete(registrant.id);
                      }
                      setSelectedIds(newIds);
                    }}
                    className="w-4 h-4 rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{registrant.firstName} {registrant.lastName}</p>
                    <p className="text-xs text-gray-500 truncate">{registrant.email}</p>
                  </div>
                </label>
              ))
            ) : (
              <p className="text-sm text-gray-500">Aucun inscrit pour le moment</p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-4 border-t">
          <Button
            onClick={handleSendEmail}
            disabled={sendEmail.isPending || selectedIds.size === 0}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            {sendEmail.isPending ? 'Envoi en cours...' : `Envoyer à ${selectedCount} destinataire(s)`}
          </Button>
          <Button onClick={onClose} variant="outline" className="flex-1">
            Annuler
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminMasterclass() {
  const [tz, setTz] = useState('UTC');
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [editingMasterclassId, setEditingMasterclassId] = useState<number | null>(null);
  const [mcForm, setMcForm] = useState({ title: '', subtitle: '', description: '', priceCents: 4900, currency: 'EUR' });
  const [newSessionFor, setNewSessionFor] = useState<number | null>(null);
  const [sessionForm, setSessionForm] = useState({ startLocal: '', placesTotal: 20, teamsLink: '' });
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [editSessionForm, setEditSessionForm] = useState({ capacity: 20, meetingUrl: '', startLocal: '' });
  const [viewingRegistrantsFor, setViewingRegistrantsFor] = useState<number | null>(null);
  const [sendingEmailFor, setSendingEmailFor] = useState<number | null>(null);
  const [showEmailHistory, setShowEmailHistory] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'sent' | 'failed'>('all');
  const [showAddSessionForm, setShowAddSessionForm] = useState(false);
  const [sessionFormData, setSessionFormData] = useState({ masterclassId: 0, startLocal: '', capacity: 20, meetingUrl: '' });

  useEffect(() => setTz(getUserTimezone()), []);

  const handleAddSession = async () => {
    if (!sessionFormData.startLocal || sessionFormData.masterclassId === 0) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    try {
      // Conversion Martinique (UTC-4) → UTC
      const startAtUtc = zonedTimeToUtc(sessionFormData.startLocal, 'America/Martinique');
      await addSession.mutateAsync({
        masterclassId: sessionFormData.masterclassId,
        startLocal: sessionFormData.startLocal,
        timezone: 'America/Martinique',
        capacity: sessionFormData.capacity,
        meetingUrl: sessionFormData.meetingUrl,
      });
      toast.success('Session ajoutée avec succès');
      setSessionFormData({ masterclassId: 0, startLocal: '', capacity: 20, meetingUrl: '' });
      setShowAddSessionForm(false);
    } catch (error) {
      toast.error('Erreur lors de l\'ajout de la session');
    }
  };

  const { data, refetch, isLoading } = trpc.admin.getMasterclasses.useQuery();
  const createMc = trpc.admin.createMasterclass.useMutation({ onSuccess: () => refetch() });
  const updateMc = trpc.admin.updateMasterclass.useMutation({ onSuccess: () => refetch() });
  const toggleVis = trpc.admin.toggleMasterclassVisibility.useMutation({ onSuccess: () => refetch() });
  const deleteMc = trpc.admin.deleteMasterclass.useMutation({ onSuccess: () => refetch() });
  const addSession = trpc.admin.addMasterclassSession.useMutation({ onSuccess: () => { refetch(); setNewSessionFor(null); } });
  const deleteSession = trpc.admin.deleteMasterclassSession.useMutation({ onSuccess: () => refetch() });
  const updateSession = trpc.admin.updateMasterclassSession.useMutation({ onSuccess: () => { refetch(); setEditingSessionId(null); } });
  const getRegistrants = trpc.admin.getSessionRegistrants.useQuery(
    { sessionId: viewingRegistrantsFor || 0 },
    { enabled: viewingRegistrantsFor !== null }
  );
  const emailHistory = trpc.admin.getEmailHistory.useQuery(
    {},
    { enabled: showEmailHistory }
  );

  const now = new Date();

  const tableRows = useMemo(() => {
    const rows: any[] = [];
    (data ?? []).forEach((mc: any) => {
      (mc.sessions ?? []).forEach((session: any) => {
        rows.push({
          masterclass: mc,
          session: session,
          isPast: new Date(session.startAtUtc) <= now,
        });
      });
    });
    return rows;
  }, [data]);

  const filtered = useMemo(() => {
    return tableRows.filter(row => tab === 'upcoming' ? !row.isPast : row.isPast);
  }, [tableRows, tab]);

  if (isLoading) return <DashboardLayout><div className="p-8 text-center">Chargement…</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Gestion des Masterclasses</h1>
            <p className="text-sm text-gray-600 mt-2">Fuseau horaire: <span className="font-mono font-semibold">{tz}</span></p>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700 h-10 px-6">
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle masterclass
          </Button>
        </div>

        {/* Add Session Form */}
        {showAddSessionForm && (
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Ajouter une nouvelle session
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Masterclass</label>
                  <select
                    value={sessionFormData.masterclassId}
                    onChange={(e) => setSessionFormData({ ...sessionFormData, masterclassId: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value={0}>Sélectionner une masterclass</option>
                    {(data ?? []).map((mc: any) => (
                      <option key={mc.id} value={mc.id}>{mc.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Date et heure (Martinique)</label>
                  <input
                    type="datetime-local"
                    value={sessionFormData.startLocal}
                    onChange={(e) => setSessionFormData({ ...sessionFormData, startLocal: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Capacité</label>
                  <input
                    type="number"
                    value={sessionFormData.capacity}
                    onChange={(e) => setSessionFormData({ ...sessionFormData, capacity: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Lien Teams (optionnel)</label>
                  <input
                    type="url"
                    value={sessionFormData.meetingUrl}
                    onChange={(e) => setSessionFormData({ ...sessionFormData, meetingUrl: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="https://teams.microsoft.com/..."
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAddSessionForm(false);
                    setSessionFormData({ masterclassId: 0, startLocal: '', capacity: 20, meetingUrl: '' });
                  }}
                >
                  Annuler
                </Button>
                <Button
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={handleAddSession}
                  disabled={addSession.isPending}
                >
                  {addSession.isPending ? 'Ajout en cours...' : 'Ajouter la session'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <div className="flex gap-2 border-b">
          <button
            onClick={() => setTab('upcoming')}
            className={`px-4 py-2 font-medium border-b-2 transition ${
              tab === 'upcoming'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            À venir
          </button>
          <button
            onClick={() => setTab('past')}
            className={`px-4 py-2 font-medium border-b-2 transition ${
              tab === 'past' && !showEmailHistory
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Passées
          </button>
          <button
            onClick={() => setShowEmailHistory(true)}
            className={`px-4 py-2 font-medium border-b-2 transition flex items-center gap-2 ${
              showEmailHistory
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            📧 Historique
          </button>
        </div>

        {/* Email History View */}
        {showEmailHistory ? (
          <div className="space-y-4">
            {/* Search and Filter */}
            <div className="flex gap-4 items-center">
              <Input
                placeholder="Rechercher par email ou sujet..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="flex-1"
              />
              <select
                value={historyFilter}
                onChange={(e) => setHistoryFilter(e.target.value as 'all' | 'sent' | 'failed')}
                className="px-3 py-2 border rounded-lg bg-white"
              >
                <option value="all">Tous</option>
                <option value="sent">✓ Envoyés</option>
                <option value="failed">✗ Échoués</option>
              </select>
            </div>

            {/* Stats */}
            {emailHistory.data && (
              <div className="grid grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-blue-600">{emailHistory.data.stats.total}</p>
                      <p className="text-sm text-gray-600">Total</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-green-600">{emailHistory.data.stats.sent}</p>
                      <p className="text-sm text-gray-600">Envoyés</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-red-600">{emailHistory.data.stats.failed}</p>
                      <p className="text-sm text-gray-600">Échoués</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-2">Taux de succès</p>
                      <p className="text-3xl font-bold text-blue-600">
                        {emailHistory.data.stats.total > 0
                          ? Math.round((emailHistory.data.stats.sent / emailHistory.data.stats.total) * 100)
                          : 0}%
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* History Table */}
            <div className="overflow-x-auto border rounded-lg">
              <table className="w-full">
                <thead className="bg-gray-100 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Destinataire</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Sujet</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Template</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {emailHistory.data?.logs
                    .filter(log => {
                      const matchesSearch = historySearch === '' ||
                        log.recipientEmail.toLowerCase().includes(historySearch.toLowerCase()) ||
                        log.subject.toLowerCase().includes(historySearch.toLowerCase());
                      const matchesFilter = historyFilter === 'all' || log.status === historyFilter;
                      return matchesSearch && matchesFilter;
                    })
                    .map((log: any) => (
                      <tr key={log.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {new Date(log.sentAt).toLocaleString('fr-FR')}
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-medium text-gray-900">{log.recipientName}</p>
                            <p className="text-sm text-gray-600">{log.recipientEmail}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">{log.subject}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                            {log.templateType}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {log.status === 'sent' ? (
                            <span className="flex items-center gap-1 text-green-600 font-medium">
                              <Check className="w-4 h-4" /> Envoyé
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-red-600 font-medium">
                              <X className="w-4 h-4" /> Échoué
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {emailHistory.data?.logs.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Aucun email envoyé pour le moment
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Table */}
            <div className="overflow-x-auto border rounded-lg">
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Masterclass</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Places</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Inscrits</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.length > 0 ? (
                filtered.map((row: any) => (
                  <tr key={`${row.masterclass.id}-${row.session.id}`} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{row.masterclass.title}</p>
                        <p className="text-sm text-gray-600">{row.masterclass.subtitle}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div>
                        <p className="font-medium">{formatDate(new Date(row.session.startAtUtc), tz)}</p>
                        <p className="text-gray-600">{formatTime(new Date(row.session.startAtUtc), tz)}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">{row.session.capacity}</td>
                    <td className="px-6 py-4 text-sm font-medium text-blue-600">{row.session.registrationCount || 0}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setViewingRegistrantsFor(row.session.id)}
                          className="p-2 hover:bg-blue-100 rounded text-blue-600 transition"
                          title="Voir les inscrits"
                        >
                          <Users className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setSendingEmailFor(row.session.id)}
                          className="p-2 hover:bg-green-100 rounded text-green-600 transition"
                          title="Envoyer un email"
                        >
                          <Mail className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingSessionId(row.session.id)}
                          className="p-2 hover:bg-yellow-100 rounded text-yellow-600 transition"
                          title="Éditer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteSession.mutate({ id: row.session.id })}
                          className="p-2 hover:bg-red-100 rounded text-red-600 transition"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    Aucune masterclass {tab === 'upcoming' ? 'à venir' : 'passée'}
                  </td>
                </tr>
              )}
            </tbody>
            </table>
            </div>
          </div>
        )}

        {/* Viewing Registrants */}
        {viewingRegistrantsFor !== null && (
          <Card className="border-2 border-blue-200">
            <CardHeader className="bg-blue-50 border-b">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Inscrits à cette session
                </CardTitle>
                <button onClick={() => setViewingRegistrantsFor(null)} className="text-gray-500 hover:text-gray-700">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {getRegistrants.isLoading ? (
                <p className="text-center text-gray-500">Chargement...</p>
              ) : getRegistrants.data && getRegistrants.data.length > 0 ? (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {getRegistrants.data.map((reg: any) => (
                    <div key={reg.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition">
                      <p className="font-medium text-gray-900">{reg.firstName} {reg.lastName}</p>
                      <p className="text-sm text-gray-600">{reg.email}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500">Aucun inscrit pour le moment</p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Email Sender */}
        {sendingEmailFor !== null && (
          <EmailSenderCard
            sessionId={sendingEmailFor}
            getRegistrants={getRegistrants}
            onClose={() => setSendingEmailFor(null)}
            onSuccess={() => {
              refetch();
              setSendingEmailFor(null);
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
