import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { trpc } from '@/lib/trpc';
import { Edit2, Eye, EyeOff, Plus, Trash2, Link2, Mail, Users } from 'lucide-react';
import { toast } from 'sonner';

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
  const [templateType, setTemplateType] = useState<'confirmation' | 'reminder' | 'thanks' | 'custom'>('custom');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showPreview, setShowPreview] = useState(false);

  const sendEmail = trpc.admin.sendEmailToMasterclassRegistrants.useMutation({
    onSuccess: (data) => {
      toast.success(`Email envoyé à ${data.sent} inscrit(s)`);
      if (data.errors && data.errors > 0) {
        toast.warning(`${data.errors} erreur(s) lors de l'envoi`);
      }
      onSuccess();
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const handleTemplateChange = (type: 'confirmation' | 'reminder' | 'thanks' | 'custom') => {
    setTemplateType(type);
    if (type !== 'custom') {
      const template = EMAIL_TEMPLATES[type];
      setSubject(template.subject);
      setMessage(template.message);
    } else {
      setSubject('');
      setMessage('');
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.size === (getRegistrants.data?.length || 0)) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set((getRegistrants.data || []).map((r: any) => r.id)));
    }
  };

  const toggleRegistrant = (id: number) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const handleSend = async () => {
    if (!subject.trim() || !message.trim()) {
      toast.error('Veuillez remplir le sujet et le message');
      return;
    }

    if (selectedIds.size === 0) {
      toast.error('Veuillez sélectionner au moins un destinataire');
      return;
    }

    setSending(true);
    try {
      await sendEmail.mutateAsync({
        sessionId,
        subject,
        message,
        selectedIds: Array.from(selectedIds),
      });
    } finally {
      setSending(false);
    }
  };

  const registrantCount = getRegistrants.data?.length || 0;
  const selectedCount = selectedIds.size;

  const htmlPreview = `
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .content { background: white; padding: 20px; border-radius: 5px; }
          p { margin: 10px 0; white-space: pre-wrap; }
          .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="content">
            <h2>${subject}</h2>
            <div>${message.split('\n').map(line => `<p>${line}</p>`).join('')}</div>
            <div class="footer">
              <p>À très bientôt,<br><strong>Samantha</strong><br><strong>Équipe High Level Business</strong></p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Envoyer un email</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {registrantCount === 0 ? (
            <p className="text-gray-500">Aucun inscrit pour cette session</p>
          ) : (
            <>
              {/* Template Selection */}
              <div>
                <label className="text-sm font-medium block mb-2">Modèle d'email</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {[
                    { id: 'confirmation', label: 'Confirmation' },
                    { id: 'reminder', label: 'Rappel' },
                    { id: 'thanks', label: 'Remerciement' },
                    { id: 'custom', label: 'Texte libre' },
                  ].map((template) => (
                    <button
                      key={template.id}
                      onClick={() => handleTemplateChange(template.id as any)}
                      className={`p-2 rounded border text-sm transition ${
                        templateType === template.id
                          ? 'bg-blue-500 text-white border-blue-500'
                          : 'bg-white border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {template.label}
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
                />
              </div>

              {/* Preview Button */}
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="text-sm text-blue-500 hover:underline"
              >
                {showPreview ? 'Masquer l\'aperçu' : 'Voir l\'aperçu HTML'}
              </button>

              {/* HTML Preview */}
              {showPreview && (
                <div className="border rounded p-3 bg-gray-50 max-h-96 overflow-y-auto">
                  <iframe
                    srcDoc={htmlPreview}
                    className="w-full border-0 rounded"
                    style={{ minHeight: '300px' }}
                  />
                </div>
              )}

              {/* Recipient Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Destinataires ({selectedCount}/{registrantCount})</label>
                  <button
                    onClick={handleSelectAll}
                    className="text-xs text-blue-500 hover:underline"
                  >
                    {selectedIds.size === registrantCount ? 'Désélectionner tout' : 'Sélectionner tout'}
                  </button>
                </div>
                <div className="border rounded p-3 max-h-48 overflow-y-auto space-y-2 bg-gray-50">
                  {getRegistrants.isLoading ? (
                    <p className="text-sm text-gray-500">Chargement...</p>
                  ) : (getRegistrants.data || []).length > 0 ? (
                    (getRegistrants.data || []).map((registrant: any) => (
                      <label key={registrant.id} className="flex items-center gap-2 cursor-pointer hover:bg-white p-2 rounded">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(registrant.id)}
                          onChange={() => toggleRegistrant(registrant.id)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">
                          {registrant.firstName} {registrant.lastName}
                        </span>
                        <span className="text-xs text-gray-500">({registrant.email})</span>
                      </label>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">Aucun inscrit</p>
                  )}
                </div>
              </div>

              {/* Send Button */}
              <div className="flex gap-2">
                <Button
                  onClick={handleSend}
                  disabled={sending || !subject.trim() || !message.trim() || selectedIds.size === 0}
                  className="flex-1"
                >
                  {sending ? `Envoi en cours... (${selectedCount})` : `Envoyer à ${selectedCount} inscrit(s)`}
                </Button>
                <Button variant="outline" onClick={onClose}>
                  Annuler
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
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

  useEffect(() => setTz(getUserTimezone()), []);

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

  if (isLoading) return <div>Chargement…</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Masterclasses</h1>
          <p className="text-sm text-gray-600 mt-1">Fuseau horaire: {tz}</p>
          <div className="mt-3 flex gap-2">
            <Button variant={tab === 'upcoming' ? 'default' : 'outline'} onClick={() => setTab('upcoming')}>
              À venir
            </Button>
            <Button variant={tab === 'past' ? 'default' : 'outline'} onClick={() => setTab('past')}>
              Passées
            </Button>
          </div>
        </div>
        <Button onClick={() => {
          setEditingMasterclassId(0);
          setMcForm({ title: '', subtitle: '', description: '', priceCents: 4900, currency: 'EUR' });
        }}>
          <Plus className="w-4 h-4 mr-2" />
          Nouvelle masterclass
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100 border-b">
              <th className="px-4 py-2 text-left font-semibold">Masterclass</th>
              <th className="px-4 py-2 text-left font-semibold">Date</th>
              <th className="px-4 py-2 text-left font-semibold">Places</th>
              <th className="px-4 py-2 text-left font-semibold">Inscrits</th>
              <th className="px-4 py-2 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row: any, idx: number) => (
              <tr key={idx} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">
                  <div>
                    <p className="font-medium">{row.masterclass.title}</p>
                    <p className="text-xs text-gray-500">{row.masterclass.subtitle}</p>
                  </div>
                </td>
                <td className="px-4 py-2">
                  <div>
                    <p>{formatDate(new Date(row.session.startAtUtc), tz)}</p>
                    <p className="text-xs text-gray-500">{formatTime(new Date(row.session.startAtUtc), tz)}</p>
                  </div>
                </td>
                <td className="px-4 py-2">{row.session.capacity}</td>
                <td className="px-4 py-2">{row.session.registrationCount || 0}</td>
                <td className="px-4 py-2 flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => {
                    setEditingSessionId(row.session.id);
                    setEditSessionForm({
                      capacity: row.session.capacity,
                      meetingUrl: row.session.meetingUrl || '',
                      startLocal: row.session.startAtUtc ? new Date(row.session.startAtUtc).toISOString().slice(0, 16) : ''
                    });
                  }} title="Modifier la session">
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" title="Voir inscrits" onClick={() => setViewingRegistrantsFor(row.session.id)}>
                    <Users className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" title="Envoyer email" onClick={() => setSendingEmailFor(row.session.id)}>
                    <Mail className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => deleteSession.mutate({ id: row.session.id })} title="Supprimer cette date">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border rounded p-4 space-y-3">
        <p className="font-semibold">Ajouter une date à une masterclass</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Masterclass</label>
            <select 
              value={newSessionFor || ''} 
              onChange={(e) => setNewSessionFor(e.target.value ? Number(e.target.value) : null)}
              className="w-full p-2 border rounded"
            >
              <option value="">Sélectionner une masterclass</option>
              {(data ?? []).map((mc: any) => (
                <option key={mc.id} value={mc.id}>{mc.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Date et heure (en {tz})</label>
            <Input
              type="datetime-local"
              value={sessionForm.startLocal}
              onChange={(e) => setSessionForm(v => ({ ...v, startLocal: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Places</label>
            <Input
              type="number"
              min="1"
              value={sessionForm.placesTotal}
              onChange={(e) => setSessionForm(v => ({ ...v, placesTotal: Number(e.target.value) }))}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Lien Teams</label>
            <Input
              placeholder="https://teams.microsoft.com/..."
              value={sessionForm.teamsLink}
              onChange={(e) => setSessionForm(v => ({ ...v, teamsLink: e.target.value }))}
            />
          </div>
        </div>
        <Button onClick={() => {
          if (!newSessionFor || !sessionForm.startLocal) {
            alert('Veuillez remplir tous les champs');
            return;
          }
          addSession.mutate({
            masterclassId: newSessionFor,
            startLocal: sessionForm.startLocal,
            capacity: sessionForm.placesTotal,
            meetingUrl: sessionForm.teamsLink,
            timezone: tz,
          });
        }}>
          <Plus className="w-4 h-4 mr-2" />
          Ajouter la date
        </Button>
      </div>

      {editingSessionId !== null && (
        <Card>
          <CardHeader>
            <CardTitle>Modifier la session</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-sm font-medium">Date et heure (en {tz})</label>
              <Input
                type="datetime-local"
                value={editSessionForm.startLocal}
                onChange={(e) => setEditSessionForm(v => ({ ...v, startLocal: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Places</label>
              <Input
                type="number"
                min="1"
                value={editSessionForm.capacity}
                onChange={(e) => setEditSessionForm(v => ({ ...v, capacity: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Lien Teams</label>
              <Input
                placeholder="https://teams.microsoft.com/..."
                value={editSessionForm.meetingUrl}
                onChange={(e) => setEditSessionForm(v => ({ ...v, meetingUrl: e.target.value }))}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={() => {
                updateSession.mutate({
                  id: editingSessionId,
                  capacity: editSessionForm.capacity,
                  meetingUrl: editSessionForm.meetingUrl,
                  startLocal: editSessionForm.startLocal,
                  timezone: tz,
                });
              }}>
                Enregistrer
              </Button>
              <Button variant="outline" onClick={() => setEditingSessionId(null)}>Annuler</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {viewingRegistrantsFor !== null && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Inscrits à cette session</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {getRegistrants.isLoading ? (
              <p>Chargement...</p>
            ) : getRegistrants.data && getRegistrants.data.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {getRegistrants.data.map((reg: any) => (
                  <div key={reg.id} className="p-2 bg-gray-50 rounded border border-gray-200">
                    <p className="text-sm font-medium">{reg.firstName} {reg.lastName}</p>
                    <p className="text-xs text-gray-600">{reg.email}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Aucun inscrit pour le moment</p>
            )}
            <Button variant="outline" onClick={() => setViewingRegistrantsFor(null)}>Fermer</Button>
          </CardContent>
        </Card>
      )}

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
  );
}
