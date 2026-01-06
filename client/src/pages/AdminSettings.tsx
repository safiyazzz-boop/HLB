import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Plus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function AdminSettings() {
  const [isOpen, setIsOpen] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  // TODO: Récupérer les données via tRPC
  const admins = [
    {
      id: 1,
      email: 'admin@example.com',
      name: 'Admin Principal',
      createdAt: '2024-01-01',
    },
    {
      id: 2,
      email: 'john@example.com',
      name: 'John Doe',
      createdAt: '2024-06-15',
    },
  ];

  const handleAddAdmin = async () => {
    // TODO: Implémenter l'ajout d'admin via tRPC
    if (newAdminEmail && newAdminName) {
      console.log('Ajouter admin:', newAdminEmail, newAdminName);
      setNewAdminEmail('');
      setNewAdminName('');
      setIsOpen(false);
    }
  };

  return (
    <AdminLayout currentPage="settings">
      <div className="space-y-6">
        {/* Admins Management */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Gestion des Admins</CardTitle>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus size={18} className="mr-2" />
                  Ajouter un Admin
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ajouter un nouvel Admin</DialogTitle>
                  <DialogDescription>
                    Entrez l'email et le nom du nouvel administrateur
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      type="email"
                      placeholder="admin@example.com"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Nom</label>
                    <Input
                      placeholder="Nom complet"
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleAddAdmin} className="w-full">
                    Ajouter l'Admin
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>

          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-slate-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold">Email</th>
                    <th className="text-left py-3 px-4 font-semibold">Nom</th>
                    <th className="text-left py-3 px-4 font-semibold">Date d'ajout</th>
                    <th className="text-left py-3 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((admin) => (
                    <tr key={admin.id} className="border-b hover:bg-slate-50">
                      <td className="py-3 px-4">{admin.email}</td>
                      <td className="py-3 px-4">{admin.name}</td>
                      <td className="py-3 px-4">{admin.createdAt}</td>
                      <td className="py-3 px-4">
                        <button className="p-1 hover:bg-slate-200 rounded">
                          <Trash2 size={16} className="text-red-600" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Paramètres Généraux</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label className="text-sm font-medium">Nom du Site</label>
              <Input placeholder="High Level Business" />
            </div>

            <div>
              <label className="text-sm font-medium">Email de Contact</label>
              <Input type="email" placeholder="contact@example.com" />
            </div>

            <div>
              <label className="text-sm font-medium">Téléphone</label>
              <Input placeholder="+33 6 12 34 56 78" />
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <textarea
                className="w-full p-2 border rounded-lg"
                rows={4}
                placeholder="Description du site"
              />
            </div>

            <Button>Enregistrer les Paramètres</Button>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Sécurité</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label className="text-sm font-medium">Ancien Mot de Passe</label>
              <Input type="password" />
            </div>

            <div>
              <label className="text-sm font-medium">Nouveau Mot de Passe</label>
              <Input type="password" />
            </div>

            <div>
              <label className="text-sm font-medium">Confirmer le Mot de Passe</label>
              <Input type="password" />
            </div>

            <Button>Changer le Mot de Passe</Button>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
