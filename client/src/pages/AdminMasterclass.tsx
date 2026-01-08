import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit2, Trash2, Archive, Eye, EyeOff, Plus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function AdminMasterclass() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // TODO: Récupérer les données via tRPC
  const masterclasses = [
    {
      id: 1,
      title: 'Optimisation Fiscale 2024',
      date: '2024-01-15',
      time: '14:00',
      price: '€39',
      participants: 45,
      visible: true,
      archived: false,
    },
    {
      id: 2,
      title: 'Financement Privé',
      date: '2024-01-22',
      time: '15:00',
      price: '€39',
      participants: 32,
      visible: true,
      archived: false,
    },
    {
      id: 3,
      title: 'Levée de Fonds',
      date: '2024-01-29',
      time: '16:00',
      price: '€39',
      participants: 28,
      visible: false,
      archived: false,
    },
  ];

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
                <DialogTitle>
                  {editingId ? 'Modifier la Masterclass' : 'Nouvelle Masterclass'}
                </DialogTitle>
                <DialogDescription>
                  Remplissez les informations ci-dessous
                </DialogDescription>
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
                <Button className="w-full">
                  {editingId ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Masterclass Table */}
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-slate-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold">Titre</th>
                    <th className="text-left py-3 px-4 font-semibold">Date</th>
                    <th className="text-left py-3 px-4 font-semibold">Heure</th>
                    <th className="text-left py-3 px-4 font-semibold">Prix</th>
                    <th className="text-left py-3 px-4 font-semibold">Participants</th>
                    <th className="text-left py-3 px-4 font-semibold">Visible</th>
                    <th className="text-left py-3 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {masterclasses.map((mc) => (
                    <tr key={mc.id} className="border-b hover:bg-slate-50">
                      <td className="py-3 px-4 font-medium">{mc.title}</td>
                      <td className="py-3 px-4">{mc.date}</td>
                      <td className="py-3 px-4">{mc.time}</td>
                      <td className="py-3 px-4">{mc.price}</td>
                      <td className="py-3 px-4">{mc.participants}</td>
                      <td className="py-3 px-4">
                        <button className="p-1 hover:bg-slate-200 rounded">
                          {mc.visible ? (
                            <Eye size={18} className="text-green-600" />
                          ) : (
                            <EyeOff size={18} className="text-slate-400" />
                          )}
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
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
