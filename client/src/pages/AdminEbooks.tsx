import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit2, Trash2, Archive, Eye, EyeOff, Plus, Download } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function AdminEbooks() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // TODO: Récupérer les données via tRPC
  const ebooks = [
    {
      id: 1,
      title: 'Guide Fiscalité SASU',
      description: 'Guide complet sur la fiscalité des SASU',
      price: '€0',
      downloads: 234,
      visible: true,
      archived: false,
    },
    {
      id: 2,
      title: 'Financement Privé Complet',
      description: 'Stratégies complètes pour le financement privé',
      price: '€29',
      downloads: 189,
      visible: true,
      archived: false,
    },
    {
      id: 3,
      title: 'Levée de Fonds 2025',
      description: 'Guide pour réussir votre levée de fonds',
      price: '€39',
      downloads: 156,
      visible: true,
      archived: false,
    },
  ];

  return (
    <AdminLayout currentPage="ebooks">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Gestion des Ebooks</h2>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus size={18} className="mr-2" />
                Ajouter un Ebook
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingId ? 'Modifier l\'Ebook' : 'Nouvel Ebook'}
                </DialogTitle>
                <DialogDescription>
                  Remplissez les informations ci-dessous
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Titre</label>
                  <Input placeholder="Titre de l'ebook" />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <textarea
                    className="w-full p-2 border rounded-lg"
                    rows={3}
                    placeholder="Description de l'ebook"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Prix (€)</label>
                  <Input type="number" placeholder="0" />
                </div>
                <div>
                  <label className="text-sm font-medium">Fichier PDF</label>
                  <Input type="file" accept=".pdf" />
                </div>
                <Button className="w-full">
                  {editingId ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Ebooks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ebooks.map((ebook) => (
            <Card key={ebook.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{ebook.title}</CardTitle>
                    <p className="text-sm text-slate-600 mt-1">{ebook.description}</p>
                  </div>
                  <button className="p-1 hover:bg-slate-200 rounded">
                    {ebook.visible ? (
                      <Eye size={18} className="text-green-600" />
                    ) : (
                      <EyeOff size={18} className="text-slate-400" />
                    )}
                  </button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Prix</p>
                    <p className="text-lg font-bold">{ebook.price}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Téléchargements</p>
                    <p className="text-lg font-bold flex items-center gap-1">
                      <Download size={18} />
                      {ebook.downloads}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Edit2 size={16} className="mr-1" />
                    Modifier
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Archive size={16} className="mr-1" />
                    Archiver
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Trash2 size={16} className="mr-1" />
                    Supprimer
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
