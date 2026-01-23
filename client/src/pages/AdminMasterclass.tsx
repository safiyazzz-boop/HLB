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

interface EmailSenderCardProps {
  sessionId: number;
  getRegistrants: any;
  onClose: () => void;
  onSuccess: () => void;
}

function EmailSenderCard({ sessionId, getRegistrants, onClose, onSuccess }: EmailSenderCardProps) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const sendEmail = trpc.admin.sendEmailToMasterclassRegistrants.useMutation({
    onSuccess: (data) => {
      toast.success(`Email envoyé à ${data.sent} inscrit(s)`);
      if (data.errors > 0) {
        toast.warning(`${data.errors} erreur(s) lors de l'envoi`);
      }
      onSuccess();
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const handleSend = async () => {
    if (!subject.trim() || !message.trim()) {
      toast.error('Veuillez remplir le sujet et le message');
      return;
    }

    setSending(true);
    try {
      await sendEmail.mutateAsync({
        sessionId,
        subject,
        message,
      });
    } finally {
      setSending(false);
    }
  };

  const registrantCount = getRegistrants.data?.length || 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Envoyer un email</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {registrantCount === 0 ? (
          <p className="text-gray-500">Aucun inscrit pour cette session</p>
        ) : (
          <>
            <p className="text-sm text-gray-600">Envoyer à {registrantCount} inscrit(s)</p>
            <div>
              <label className="text-sm font-medium">Sujet *</label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Sujet de l'email"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Message *</label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Contenu du message"
                rows={5}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleSend}
                disabled={sending || !subject.trim() || !message.trim()}
                className="flex-1"
              >
                {sending ? 'Envoi en cours...' : 'Envoyer'}
              </Button>
              <Button variant="outline" onClick={onClose}>
                Annuler
              </Button>
            </div>
          </>
        )}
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
