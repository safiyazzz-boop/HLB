import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Plus, UserPlus, Shield, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function AdminAccounts() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedAdminId, setSelectedAdminId] = useState<number | null>(null);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [formError, setFormError] = useState('');

  const utils = trpc.useUtils();
  
  // Récupérer la liste des admins
  const { data: admins, isLoading } = trpc.admin.getAdmins.useQuery();
  
  // Récupérer l'utilisateur connecté
  const { data: currentUser } = trpc.auth.me.useQuery();

  // Mutation pour ajouter un admin
  const addAdminMutation = trpc.admin.addAdmin.useMutation({
    onSuccess: (data) => {
      utils.admin.getAdmins.invalidate();
      setIsAddDialogOpen(false);
      setNewAdminEmail('');
      setNewAdminName('');
      setFormError('');
      
      if (data.promoted) {
        toast.success('Utilisateur promu administrateur avec succès');
      } else {
        toast.success('Nouvel administrateur ajouté avec succès');
      }
    },
    onError: (error) => {
      setFormError(error.message);
    },
  });

  // Mutation pour supprimer un admin
  const removeAdminMutation = trpc.admin.removeAdmin.useMutation({
    onSuccess: () => {
      utils.admin.getAdmins.invalidate();
      setIsDeleteDialogOpen(false);
      setSelectedAdminId(null);
      toast.success('Administrateur supprimé avec succès');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleAddAdmin = async () => {
    setFormError('');
    
    if (!newAdminEmail || !newAdminName) {
      setFormError('Veuillez remplir tous les champs');
      return;
    }

    // Validation email basique
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newAdminEmail)) {
      setFormError('Veuillez entrer une adresse email valide');
      return;
    }

    addAdminMutation.mutate({
      email: newAdminEmail,
      name: newAdminName,
    });
  };

  const handleDeleteAdmin = (adminId: number) => {
    setSelectedAdminId(adminId);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteAdmin = () => {
    if (selectedAdminId) {
      removeAdminMutation.mutate({ userId: selectedAdminId });
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <AdminLayout currentPage="accounts">
      <div className="space-y-6">
        {/* Header Card */}
        <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white border-0">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-lg">
                <Shield size={28} />
              </div>
              <div>
                <CardTitle className="text-2xl">Gestion des Comptes Admin</CardTitle>
                <CardDescription className="text-blue-100">
                  Gérez les accès administrateurs au tableau de bord
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Admins List */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Administrateurs</CardTitle>
              <CardDescription>
                {admins?.length || 0} administrateur{(admins?.length || 0) > 1 ? 's' : ''} actif{(admins?.length || 0) > 1 ? 's' : ''}
              </CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <UserPlus size={18} className="mr-2" />
                  Ajouter un Admin
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ajouter un nouvel Administrateur</DialogTitle>
                  <DialogDescription>
                    L'utilisateur aura accès à toutes les fonctionnalités du tableau de bord admin.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {formError && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                      <AlertCircle size={18} />
                      <span className="text-sm">{formError}</span>
                    </div>
                  )}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      type="email"
                      placeholder="admin@example.com"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      disabled={addAdminMutation.isPending}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nom complet</label>
                    <Input
                      placeholder="Jean Dupont"
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      disabled={addAdminMutation.isPending}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddDialogOpen(false);
                      setFormError('');
                      setNewAdminEmail('');
                      setNewAdminName('');
                    }}
                    disabled={addAdminMutation.isPending}
                  >
                    Annuler
                  </Button>
                  <Button
                    onClick={handleAddAdmin}
                    disabled={addAdminMutation.isPending}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {addAdminMutation.isPending ? 'Ajout en cours...' : 'Ajouter'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg animate-pulse">
                    <div className="w-10 h-10 bg-slate-200 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-32 bg-slate-200 rounded"></div>
                      <div className="h-3 w-48 bg-slate-200 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : admins && admins.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b bg-slate-50">
                    <tr>
                      <th className="text-left py-3 px-4 font-semibold">Administrateur</th>
                      <th className="text-left py-3 px-4 font-semibold">Email</th>
                      <th className="text-left py-3 px-4 font-semibold">Date d'ajout</th>
                      <th className="text-left py-3 px-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {admins.map((admin) => {
                      const isCurrentUser = currentUser?.email === admin.email;
                      return (
                        <tr key={admin.id} className="border-b hover:bg-slate-50">
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                                {admin.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-medium">{admin.name}</p>
                                {isCurrentUser && (
                                  <span className="text-xs text-green-600 flex items-center gap-1">
                                    <CheckCircle2 size={12} />
                                    Vous
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-slate-600">{admin.email}</td>
                          <td className="py-4 px-4 text-slate-600">{formatDate(admin.createdAt)}</td>
                          <td className="py-4 px-4">
                            {!isCurrentUser ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => handleDeleteAdmin(admin.id)}
                              >
                                <Trash2 size={16} />
                              </Button>
                            ) : (
                              <span className="text-xs text-slate-400">-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <Shield size={48} className="mx-auto mb-4 opacity-50" />
                <p>Aucun administrateur configuré</p>
                <p className="text-sm">Ajoutez votre premier administrateur pour commencer</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <AlertCircle className="text-amber-600 flex-shrink-0" size={20} />
              <div className="text-sm text-amber-800">
                <p className="font-medium mb-1">À propos des droits administrateur</p>
                <ul className="list-disc list-inside space-y-1 text-amber-700">
                  <li>Les administrateurs ont accès à toutes les fonctionnalités du tableau de bord</li>
                  <li>Ils peuvent voir et gérer les prospects, masterclass, ebooks et paiements</li>
                  <li>Ils peuvent ajouter ou supprimer d'autres administrateurs</li>
                  <li>Vous ne pouvez pas supprimer votre propre compte administrateur</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cet administrateur ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. L'utilisateur perdra tous ses accès au tableau de bord administrateur.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removeAdminMutation.isPending}>
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteAdmin}
              disabled={removeAdminMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {removeAdminMutation.isPending ? 'Suppression...' : 'Supprimer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
