import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit2, Trash2, Archive, Eye, EyeOff, Plus, Users } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

// Color mapping based on participation count
const getParticipationColor = (count: number): string => {
  if (count === 1) return 'text-blue-600'; // 1st masterclass
  if (count === 2) return 'text-green-600'; // 2nd masterclass
  if (count === 3) return 'text-orange-600'; // 3rd masterclass
  return 'text-red-600'; // 4+ masterclass
};

const getParticipationBgColor = (count: number): string => {
  if (count === 1) return 'bg-blue-100';
  if (count === 2) return 'bg-green-100';
  if (count === 3) return 'bg-orange-100';
  return 'bg-red-100';
};

export default function AdminMasterclass() {
  const [isOpen, setIsOpen] = useState(false);
  const [showRegistrants, setShowRegistrants] = useState(false);
  const [selectedMasterclassId, setSelectedMasterclassId] = useState<number | null>(null);

  const { data: masterclasses, isLoading, error } = trpc.admin.getMasterclasses.useQuery(undefined, {
    retry: 1,
  });
  const { data: registrants, isLoading: registrantsLoading } = trpc.admin.getMasterclassRegistrants.useQuery(
    { masterclassId: selectedMasterclassId || 0 },
    { 
      enabled: !!selectedMasterclassId && showRegistrants,
      retry: 1,
    }
  );

  // Handle error state
  if (error) {
    return (
      <AdminLayout currentPage="masterclass">
        <div className="flex items-center justify-center min-h-screen">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-red-600">Erreur de Chargement</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 mb-4">{error.message || 'Une erreur est survenue lors du chargement des masterclasses.'}</p>
              <button onClick={() => window.location.reload()} className="text-blue-600 hover:underline">
                Réessayer
              </button>
            </CardContent>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  const handleViewRegistrants = (masterclassId: number) => {
    setSelectedMasterclassId(masterclassId);
    setShowRegistrants(true);
  };

  const handleCloseRegistrants = () => {
    setShowRegistrants(false);
    setSelectedMasterclassId(null);
  };

  const selectedMasterclass = masterclasses?.find((mc) => mc.id === selectedMasterclassId);

  return (
    <AdminLayout currentPage="masterclass">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Gestion des Masterclass</h2>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus size={18} className="mr-2" />
                Ajouter une Masterclass
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nouvelle Masterclass</DialogTitle>
                <DialogDescription>Remplissez les informations ci-dessous</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Titre</label>
                  <Input placeholder="Titre de la masterclass" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Date</label>
                    <Input type="date" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Heure</label>
                    <Input type="time" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Prix (€ HT)</label>
                  <Input type="number" placeholder="39" />
                </div>
                <div>
                  <label className="text-sm font-medium">Lien Teams</label>
                  <Input placeholder="https://teams.microsoft.com/..." />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <textarea
                    className="w-full p-2 border rounded-lg"
                    rows={4}
                    placeholder="Description de la masterclass"
                  />
                </div>
                <Button className="w-full">Créer</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Masterclass Table */}
        <Card>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="text-center py-8 text-slate-500">Chargement...</div>
            ) : masterclasses && masterclasses.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b bg-slate-50">
                    <tr>
                      <th className="text-left py-3 px-4 font-semibold">Titre</th>
                      <th className="text-left py-3 px-4 font-semibold">Date</th>
                      <th className="text-left py-3 px-4 font-semibold">Heure</th>
                      <th className="text-left py-3 px-4 font-semibold">Prix</th>
                      <th className="text-left py-3 px-4 font-semibold">Inscrits</th>
                      <th className="text-left py-3 px-4 font-semibold">Visible</th>
                      <th className="text-left py-3 px-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {masterclasses.map((mc) => {
                      const date = new Date(mc.date);
                      const formattedDate = date.toLocaleDateString('fr-FR');
                      const formattedTime = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

                      return (
                        <tr key={mc.id} className="border-b hover:bg-slate-50">
                          <td className="py-3 px-4 font-medium">{mc.title}</td>
                          <td className="py-3 px-4">{formattedDate}</td>
                          <td className="py-3 px-4">{formattedTime}</td>
                          <td className="py-3 px-4">€{mc.priceHt}</td>
                          <td className="py-3 px-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewRegistrants(mc.id)}
                              className="flex items-center gap-2"
                            >
                              <Users size={16} />
                              {mc.placesTotal! - (mc.placesAvailable || 0)} / {mc.placesTotal}
                            </Button>
                          </td>
                          <td className="py-3 px-4">
                            <button className="p-1 hover:bg-slate-200 rounded">
                              <Eye size={18} className="text-green-600" />
                            </button>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <button className="p-1 hover:bg-slate-200 rounded">
                                <Edit2 size={16} className="text-blue-600" />
                              </button>
                              <button className="p-1 hover:bg-slate-200 rounded">
                                <Archive size={16} className="text-orange-600" />
                              </button>
                              <button className="p-1 hover:bg-slate-200 rounded">
                                <Trash2 size={16} className="text-red-600" />
                              </button>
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

        {/* Registrants Modal */}
        <Dialog open={showRegistrants} onOpenChange={handleCloseRegistrants}>
          <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Inscrits - {selectedMasterclass?.title}</DialogTitle>
              <DialogDescription>
                Liste des participants à cette masterclass
              </DialogDescription>
            </DialogHeader>
            {registrantsLoading ? (
              <div className="text-center py-8 text-slate-500">Chargement...</div>
            ) : registrants && registrants.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b bg-slate-50">
                    <tr>
                      <th className="text-left py-2 px-3 font-semibold">Nom</th>
                      <th className="text-left py-2 px-3 font-semibold">Email</th>
                      <th className="text-left py-2 px-3 font-semibold">Téléphone</th>
                      <th className="text-left py-2 px-3 font-semibold">Participations</th>
                      <th className="text-left py-2 px-3 font-semibold">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrants.map((reg) => (
                      <tr key={reg.id} className="border-b hover:bg-slate-50">
                        <td className="py-2 px-3 font-medium">
                          {reg.firstName} {reg.lastName}
                        </td>
                        <td className="py-2 px-3">{reg.email}</td>
                        <td className="py-2 px-3">{reg.phone || '-'}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold ${getParticipationBgColor(
                              reg.participationCount
                            )} ${getParticipationColor(reg.participationCount)}`}
                          >
                            {reg.participationCount}
                            {reg.participationCount === 1 && 'ère'}
                            {reg.participationCount > 1 && 'ème'}
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">
                            {reg.status}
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
      </div>
    </AdminLayout>
  );
}
