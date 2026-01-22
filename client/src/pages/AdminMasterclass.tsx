'use client';
import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { Edit2, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { formatForDatetimeLocal } from '@shared/timezone';

function getUserTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function formatInTz(date: Date, tz: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: tz,
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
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
  const [mcFormState, setMcFormState] = useState<'create' | 'edit'>('create');
  const [addingParticipantFor, setAddingParticipantFor] = useState<number | null>(null);
  const [participantForm, setParticipantForm] = useState({ firstName: '', lastName: '', email: '' });
  const [editingTeamsFor, setEditingTeamsFor] = useState<number | null>(null);
  const [teamsUrl, setTeamsUrl] = useState('');


  useEffect(() => setTz(getUserTimezone()), []);

  const { data, refetch, isLoading } = trpc.admin.getMasterclasses.useQuery();

  const createMc = trpc.admin.createMasterclass.useMutation({ onSuccess: () => refetch() });
  const updateMc = trpc.admin.updateMasterclass.useMutation({ onSuccess: () => refetch() });
  const toggleVis = trpc.admin.toggleMasterclassVisibility.useMutation({ onSuccess: () => refetch() });
  const deleteMc = trpc.admin.deleteMasterclass.useMutation({ onSuccess: () => refetch() });

  const addSession = trpc.admin.addMasterclassSession.useMutation({ onSuccess: () => { refetch(); setNewSessionFor(null); } });
  const deleteSession = trpc.admin.deleteMasterclassSession.useMutation({ onSuccess: () => refetch() });
  const registerParticipant = trpc.admin.registerParticipant.useMutation({ onSuccess: () => { refetch(); setAddingParticipantFor(null); } });
  const deleteParticipant = trpc.admin.deleteMasterclassRegistrant.useMutation({ onSuccess: () => refetch() });
  const updateSession = trpc.admin.updateMasterclassSession.useMutation({ onSuccess: () => { refetch(); setEditingTeamsFor(null); } });

  const rows = useMemo(() => data ?? [], [data]);
  const now = new Date();

  const filtered = useMemo(() => {
    return rows.filter(mc => {
      const sessions = mc.sessions ?? [];
      const hasUpcoming = sessions.some((s: any) => s.isActive === 1 && new Date(s.startAtUtc) > now);
      const hasPast = sessions.some((s: any) => new Date(s.startAtUtc) <= now);
      return tab === 'upcoming' ? hasUpcoming : hasPast;
    });
  }, [rows, tab]);

  if (isLoading) return <div>Chargement…</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Masterclasses</h1>
          <p className="text-sm text-gray-600 mt-1">Fuseau horaire (admin connecté): {tz}</p>
          <div className="mt-3 flex gap-2">
            <Button variant={tab === 'upcoming' ? 'default' : 'outline'} onClick={() => setTab('upcoming')}>
              À venir
            </Button>
            <Button variant={tab === 'past' ? 'default' : 'outline'} onClick={() => setTab('past')}>
              Passées
            </Button>
          </div>
        </div>

        <Button
          onClick={() => {
            setEditingMasterclassId(0);
            setMcForm({ title: '', subtitle: '', description: '', priceCents: 4900, currency: 'EUR' });
          }}
        >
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
              placeholder="Prix (€)"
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
              <Button
                onClick={() => {
                  if (editingMasterclassId === 0) {
                    createMc.mutate({ ...mcForm, isVisible: 1 });
                  } else {
                    updateMc.mutate({ id: editingMasterclassId, ...mcForm });
                  }
                  setEditingMasterclassId(null);
                }}
              >
                Enregistrer
              </Button>
              <Button variant="outline" onClick={() => setEditingMasterclassId(null)}>Annuler</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {filtered.map((mc: any) => (
          <Card key={mc.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {mc.title}
                    <span className="text-xs font-normal text-gray-500">({mc.visible ? 'visible' : 'invisible'})</span>
                  </CardTitle>
                  {mc.subtitle && <p className="text-sm text-gray-600 mt-1">{mc.subtitle}</p>}
                  <p className="text-sm mt-2">Prix HT: {mc.priceHt}€</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => toggleVis.mutate({ id: mc.id })}>
                    {mc.visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => {
                    setEditingMasterclassId(mc.id);
                    setMcForm({
                      title: mc.title ?? '',
                      subtitle: mc.subtitle ?? '',
                      description: mc.description ?? '',
                      priceCents: mc.priceCents ?? 4900,
                      currency: mc.currency ?? 'EUR',
                    });
                  }}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => deleteMc.mutate({ id: mc.id })}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {mc.description && <p className="text-sm text-gray-700 whitespace-pre-line">{mc.description}</p>}

              <div className="mt-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">Dates (sessions)</p>
                  <Button size="sm" onClick={() => {
                    setNewSessionFor(mc.id);
                    setSessionForm({ startLocal: '', placesTotal: 20, teamsLink: '' });
                  }}>
                    <Plus className="w-4 h-4 mr-2" /> Ajouter une date
                  </Button>
                </div>

                <div className="mt-2 space-y-2">
                  {(mc.sessions ?? []).map((s: any) => {
                    const isPast = new Date(s.startAtUtc) <= now;
                    return (
                      <div key={s.id} className="border rounded p-3 flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-medium">
                            {formatInTz(new Date(s.startAtUtc), tz)} {isPast ? <span className="text-gray-500">(passée)</span> : null}
                          </div>
                          <div className="text-xs text-gray-500">Créée en: {s.creatorTimezone}</div>
                          <div className="text-sm mt-1">Participants: {s.registrationCount}/{s.placesTotal}</div>
                          {s.teamsLink && (
                            <a className="text-sm text-blue-600 underline" href={s.teamsLink} target="_blank" rel="noreferrer">
                              Lien Teams
                            </a>
                          )}
                          {/* Afficher les inscrits */}
                          {s.registrations && s.registrations.length > 0 && (
                            <div className="mt-2 text-xs">
                              <p className="font-semibold">Inscrits:</p>
                              <ul className="space-y-1">
                                {s.registrations.map((reg: any) => (
                                  <li key={reg.id} className="text-gray-700">
                                    {reg.firstName} {reg.lastName} ({reg.email})
                                    <span className={`ml-2 px-2 py-0.5 rounded text-xs ${
                                      reg.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                      {reg.paymentStatus === 'paid' ? '✓ Payé' : '⏳ En attente'}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        <Button size="sm" variant="destructive" onClick={() => deleteSession.mutate({ id: s.id })}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>

                {newSessionFor === mc.id && (
                  <div className="mt-3 border rounded p-3 space-y-2">
                    <p className="text-sm font-semibold">Nouvelle date (en {tz})</p>
                    <Input
                      type="datetime-local"
                      value={sessionForm.startLocal}
                      onChange={(e) => setSessionForm(v => ({ ...v, startLocal: e.target.value }))}
                    />
                    <Input
                      type="number"
                      value={sessionForm.placesTotal}
                      onChange={(e) => setSessionForm(v => ({ ...v, placesTotal: Number(e.target.value) }))}
                      placeholder="Places"
                    />
                    <Input
                      value={sessionForm.teamsLink}
                      onChange={(e) => setSessionForm(v => ({ ...v, teamsLink: e.target.value }))}
                      placeholder="Lien Teams"
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          addSession.mutate({
                            masterclassId: mc.id,
                            startLocal: sessionForm.startLocal,
                            timezone: tz,
                            capacity: sessionForm.placesTotal,
                            meetingUrl: sessionForm.teamsLink || undefined,
                            isActive: 1,
                          });
                        }}
                      >
                        Ajouter
                      </Button>
                      <Button variant="outline" onClick={() => setNewSessionFor(null)}>Annuler</Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
