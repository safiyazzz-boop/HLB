import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { Mail, Plus, Trash2, Edit2 } from 'lucide-react';

// Fonction pour obtenir le fuseau horaire de l'utilisateur
function getUserTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

// Fonction pour convertir une date d'un fuseau horaire à un autre
function convertTimezone(date: Date, fromTz: string, toTz: string): Date {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: fromTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const dateObj = {
    year: parseInt(parts.find(p => p.type === 'year')?.value || '2026'),
    month: parseInt(parts.find(p => p.type === 'month')?.value || '1') - 1,
    day: parseInt(parts.find(p => p.type === 'day')?.value || '1'),
    hour: parseInt(parts.find(p => p.type === 'hour')?.value || '0'),
    minute: parseInt(parts.find(p => p.type === 'minute')?.value || '0'),
    second: parseInt(parts.find(p => p.type === 'second')?.value || '0'),
  };

  const utcDate = new Date(Date.UTC(dateObj.year, dateObj.month, dateObj.day, dateObj.hour, dateObj.minute, dateObj.second));
  
  const toFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: toTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const toParts = toFormatter.formatToParts(utcDate);
  const toYear = parseInt(toParts.find(p => p.type === 'year')?.value || '2026');
  const toMonth = parseInt(toParts.find(p => p.type === 'month')?.value || '1') - 1;
  const toDay = parseInt(toParts.find(p => p.type === 'day')?.value || '1');
  const toHour = parseInt(toParts.find(p => p.type === 'hour')?.value || '0');
  const toMinute = parseInt(toParts.find(p => p.type === 'minute')?.value || '0');
  const toSecond = parseInt(toParts.find(p => p.type === 'second')?.value || '0');

  const diff = (new Date(toYear, toMonth, toDay, toHour, toMinute, toSecond).getTime()) - (utcDate.getTime());
  return new Date(date.getTime() + diff);
}

// Fonction pour formater une date avec le fuseau horaire
function formatDateWithTimezone(date: Date, timezone: string): string {
  return new Date(date).toLocaleDateString('fr-FR', {
    timeZone: timezone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminMasterclass() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [userTimezone, setUserTimezone] = useState<string>('UTC');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    priceHt: '',
    placesTotal: '20',
    teamsLink: '',
  });

  useEffect(() => {
    setUserTimezone(getUserTimezone());
  }, []);

  const { data: masterclasses, isLoading, refetch } = trpc.admin.getMasterclasses.useQuery();
  const createMutation = trpc.admin.createMasterclass.useMutation({
    onSuccess: () => {
      refetch();
      setFormData({ title: '', description: '', date: '', priceHt: '', placesTotal: '20', teamsLink: '' });
      setShowForm(false);
    },
  });

  const updateMutation = trpc.admin.updateMasterclass.useMutation({
    onSuccess: () => {
      refetch();
      setFormData({ title: '', description: '', date: '', priceHt: '', placesTotal: '20', teamsLink: '' });
      setEditingId(null);
      setShowForm(false);
    },
  });

  const deleteMutation = trpc.admin.deleteMasterclass.useMutation({
    onSuccess: () => refetch(),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title: formData.title,
      description: formData.description,
      date: formData.date,
      timezone: userTimezone,
      priceHt: formData.priceHt,
      placesTotal: parseInt(formData.placesTotal),
      teamsLink: formData.teamsLink,
    };
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (masterclass: any) => {
    setFormData({
      title: masterclass.title,
      description: masterclass.description || '',
      date: masterclass.date.split('T')[0],
      priceHt: masterclass.priceHt.toString(),
      placesTotal: masterclass.placesTotal.toString(),
      teamsLink: masterclass.teamsLink || '',
    });
    setEditingId(masterclass.id);
    setShowForm(true);
  };

  if (isLoading) return <div>Chargement...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Masterclasses</h1>
          <p className="text-sm text-gray-600 mt-1">Fuseau horaire: {userTimezone}</p>
        </div>
        <Button onClick={() => {
          setShowForm(!showForm);
          setEditingId(null);
          setFormData({ title: '', description: '', date: '', priceHt: '', placesTotal: '20', teamsLink: '' });
        }}>
          <Plus className="w-4 h-4 mr-2" />
          Nouvelle Masterclass
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Modifier' : 'Créer'} une Masterclass</CardTitle>
            <p className="text-sm text-gray-600 mt-1">L'heure sera enregistrée en {userTimezone}</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                placeholder="Titre"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-2 border rounded"
              />
              <Input
                type="datetime-local"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
              <Input
                type="number"
                placeholder="Prix HT"
                step="0.01"
                value={formData.priceHt}
                onChange={(e) => setFormData({ ...formData, priceHt: e.target.value })}
                required
              />
              <Input
                type="number"
                placeholder="Nombre de places"
                value={formData.placesTotal}
                onChange={(e) => setFormData({ ...formData, placesTotal: e.target.value })}
              />
              <Input
                placeholder="Lien Teams"
                value={formData.teamsLink}
                onChange={(e) => setFormData({ ...formData, teamsLink: e.target.value })}
              />
              <div className="flex gap-2">
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingId ? 'Mettre à jour' : 'Créer'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                >
                  Annuler
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {masterclasses?.map((masterclass) => (
          <Card key={masterclass.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{masterclass.title}</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    {formatDateWithTimezone(new Date(masterclass.date), userTimezone)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Créée en {masterclass.timezone}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(masterclass)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteMutation.mutate({ id: masterclass.id })}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p>{masterclass.description}</p>
                <p className="text-sm">Prix HT: {masterclass.priceHt}€</p>
                <p className="text-sm">Places: {masterclass.placesAvailable}/{masterclass.placesTotal}</p>
                {masterclass.teamsLink && (
                  <p className="text-sm">
                    <a href={masterclass.teamsLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                      Lien Teams
                    </a>
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
