import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { Edit2, Eye, EyeOff, Plus, Trash2, Link2, Mail, Users } from 'lucide-react';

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

  const now = new Date();

  // Construire un tableau plat: une ligne par session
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

  // Filtrer par tab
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

      {editingMasterclassId !== null && (
        <Card>
          <CardHeader>
            <CardTitle>{editingMasterclassId === 0 ? 'Créer' : 'Modifier'} une masterclass</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Titre" value={mcForm.title} onChange={(e) => setMcForm(v => ({ ...v, title: e.target.value }))} />
            <Input placeholder="Sous-titre" value={mcForm.subtitle} onChange={(e) => setMcForm(v => ({ ...v, subtitle: e.target.value }))} />
            <textarea className="w-full p-2 border rounded" placeholder="Description" value={mcForm.description} onChange={(e) => setMcForm(v => ({ ...v, description: e.target.value }))} />
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="Prix HT (€)"
              value={Number((mcForm.priceCents / 100).toFixed(2))}
              onChange={(e) => {
                const euros = Number(e.target.value);
                setMcForm(v => ({
                  ...v,
                  priceCents: Number.isFinite(euros) ? Math.round(euros * 100) : 0,
                }));
              }}
            />
            <div className="flex gap-2">
              <Button onClick={() => {
                if (editingMasterclassId === 0) {
                  createMc.mutate({
                    title: mcForm.title,
                    subtitle: mcForm.subtitle,
                    description: mcForm.description,
                    priceCents: mcForm.priceCents,
                    currency: mcForm.currency,
                  });
                } else {
                  updateMc.mutate({
                    id: editingMasterclassId,
                    title: mcForm.title,
                    subtitle: mcForm.subtitle,
                    description: mcForm.description,
                    priceCents: mcForm.priceCents,
                    currency: mcForm.currency,
                  });
                }
                setEditingMasterclassId(null);
              }}>
                Enregistrer
              </Button>
              <Button variant="outline" onClick={() => setEditingMasterclassId(null)}>Annuler</Button>
              {editingMasterclassId !== 0 && (
                <Button variant="destructive" onClick={() => {
                  deleteMc.mutate({ id: editingMasterclassId });
                  setEditingMasterclassId(null);
                }}>
                  Supprimer
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tableau des sessions */}
      <div className="border rounded overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">Titre</th>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Heure</th>
              <th className="px-4 py-2 text-left">Prix</th>
              <th className="px-4 py-2 text-left">Inscrits</th>
              <th className="px-4 py-2 text-left">Teams</th>
              <th className="px-4 py-2 text-left">Visible</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, idx) => (
              <tr key={`${row.session.id}-${idx}`} className={row.isPast ? 'bg-gray-50' : ''}>
                <td className="px-4 py-2 font-medium">{row.masterclass.title}</td>
                <td className="px-4 py-2">{formatDate(new Date(row.session.startAtUtc), tz)}</td>
                <td className="px-4 py-2">{formatTime(new Date(row.session.startAtUtc), tz)}</td>
                <td className="px-4 py-2">€{(row.masterclass.priceCents / 100).toFixed(2)} HT</td>
                <td className="px-4 py-2">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                    {row.session.registrationCount}/{row.session.capacity}
                  </span>
                </td>
                <td className="px-4 py-2">
                  {row.session.meetingUrl ? (
                    <a href={row.session.meetingUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                      <Link2 className="w-4 h-4" />
                    </a>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="px-4 py-2">
                  <Button size="sm" variant="ghost" onClick={() => toggleVis.mutate({ id: row.masterclass.id })} title={row.masterclass.visible ? "Masquer" : "Afficher"}>
                    {row.masterclass.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </Button>
                </td>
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

      {/* Ajouter une date */}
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
              value={sessionForm.placesTotal}
              onChange={(e) => setSessionForm(v => ({ ...v, placesTotal: Number(e.target.value) }))}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Lien Teams</label>
            <Input
              value={sessionForm.teamsLink}
              onChange={(e) => setSessionForm(v => ({ ...v, teamsLink: e.target.value }))}
              placeholder="https://teams.microsoft.com/..."
            />
          </div>
        </div>
        <Button onClick={() => {
          if (newSessionFor) {
            addSession.mutate({
              masterclassId: newSessionFor,
              startLocal: sessionForm.startLocal,
              timezone: tz,
              capacity: sessionForm.placesTotal,
              meetingUrl: sessionForm.teamsLink || undefined,
              isActive: 1,
            });
            setSessionForm({ startLocal: '', placesTotal: 20, teamsLink: '' });
            setNewSessionFor(null);
          }
        }}>
          <Plus className="w-4 h-4 mr-2" /> Ajouter la date
        </Button>
      </div>

      {/* Modifier la session */}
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
                value={editSessionForm.capacity}
                onChange={(e) => setEditSessionForm(v => ({ ...v, capacity: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Lien Teams</label>
              <Input
                value={editSessionForm.meetingUrl}
                onChange={(e) => setEditSessionForm(v => ({ ...v, meetingUrl: e.target.value }))}
                placeholder="https://teams.microsoft.com/..."
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={() => {
                updateSession.mutate({
                  id: editingSessionId,
                  startLocal: editSessionForm.startLocal,
                  timezone: tz,
                  capacity: editSessionForm.capacity,
                  meetingUrl: editSessionForm.meetingUrl || undefined
                });
              }}>
                Enregistrer
              </Button>
              <Button variant="outline" onClick={() => setEditingSessionId(null)}>Annuler</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modale: Voir inscrits */}
      {viewingRegistrantsFor !== null && (
        <Card>
          <CardHeader>
            <CardTitle>Inscrits à cette session</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(() => {
              const row = filtered.find((r: any) => r.session.id === viewingRegistrantsFor);
              if (!row) return <p>Session non trouvée</p>;
              if (row.session.registrationCount === 0) {
                return <p className="text-gray-500">Aucun inscrit pour le moment</p>;
              }
              return (
                <div>
                  <p className="text-sm text-gray-600 mb-2">{row.session.registrationCount} inscrit(s)</p>
                  <p className="text-xs text-gray-400">Fonctionnalité en développement</p>
                </div>
              );
            })()}
            <Button variant="outline" onClick={() => setViewingRegistrantsFor(null)}>Fermer</Button>
          </CardContent>
        </Card>
      )}

      {/* Modale: Envoyer email */}
      {sendingEmailFor !== null && (
        <Card>
          <CardHeader>
            <CardTitle>Envoyer un email</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(() => {
              const row = filtered.find((r: any) => r.session.id === sendingEmailFor);
              if (!row) return <p>Session non trouvée</p>;
              if (row.session.registrationCount === 0) {
                return <p className="text-gray-500">Aucun inscrit pour envoyer un email</p>;
              }
              return (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Envoyer à {row.session.registrationCount} inscrit(s)</p>
                  <p className="text-xs text-gray-400">Fonctionnalité en développement</p>
                </div>
              );
            })()}
            <Button variant="outline" onClick={() => setSendingEmailFor(null)}>Fermer</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
