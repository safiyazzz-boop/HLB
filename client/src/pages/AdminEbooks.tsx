import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit2, Trash2, Eye, EyeOff, Plus, Download, X, ExternalLink } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface EbookFormData {
  title: string;
  description: string;
  price: string;
  fileUrl: string;
  fileKey: string;
  visible: number;
}

const initialFormData: EbookFormData = {
  title: '',
  description: '',
  price: '0',
  fileUrl: '',
  fileKey: '',
  visible: 1,
};

export default function AdminEbooks() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedEbookId, setSelectedEbookId] = useState<number | null>(null);
  const [formData, setFormData] = useState<EbookFormData>(initialFormData);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: ebooks, isLoading } = trpc.admin.getEbooks.useQuery();

  const createMutation = trpc.admin.createEbook.useMutation({
    onSuccess: () => {
      toast.success('Ebook créé avec succès');
      setIsCreateOpen(false);
      setFormData(initialFormData);
      utils.admin.getEbooks.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la création');
    },
  });

  const updateMutation = trpc.admin.updateEbook.useMutation({
    onSuccess: () => {
      toast.success('Ebook mis à jour');
      setIsEditOpen(false);
      setFormData(initialFormData);
      setSelectedEbookId(null);
      utils.admin.getEbooks.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la mise à jour');
    },
  });

  const toggleVisibilityMutation = trpc.admin.toggleEbookVisibility.useMutation({
    onSuccess: (data) => {
      toast.success(data.visible === 1 ? 'Ebook visible' : 'Ebook masqué');
      utils.admin.getEbooks.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors du changement de visibilité');
    },
  });

  const deleteMutation = trpc.admin.deleteEbook.useMutation({
    onSuccess: () => {
      toast.success('Ebook supprimé');
      setDeleteConfirmId(null);
      utils.admin.getEbooks.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la suppression');
    },
  });

  const handleEdit = (ebook: any) => {
    setFormData({
      title: ebook.title,
      description: ebook.description || '',
      price: ebook.price?.toString() || '0',
      fileUrl: ebook.fileUrl || '',
      fileKey: ebook.fileKey || '',
      visible: ebook.visible ?? 1,
    });
    setSelectedEbookId(ebook.id);
    setIsEditOpen(true);
  };

  const handleCreate = () => {
    if (!formData.title || !formData.fileUrl) {
      toast.error('Veuillez remplir le titre et l\'URL du fichier');
      return;
    }

    createMutation.mutate({
      title: formData.title,
      description: formData.description || undefined,
      fileUrl: formData.fileUrl,
      fileKey: formData.fileKey || formData.fileUrl,
      price: formData.price,
    });
  };

  const handleUpdate = () => {
    if (!selectedEbookId) return;

    updateMutation.mutate({
      ebookId: selectedEbookId,
      title: formData.title,
      description: formData.description,
      price: formData.price,
      visible: formData.visible,
    });
  };

  const handleToggleVisibility = (id: number) => {
    toggleVisibilityMutation.mutate({ ebookId: id });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ ebookId: id });
  };

  const EbookForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium">Titre *</label>
        <Input
          placeholder="Titre de l'ebook"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        />
      </div>
      <div>
        <label className="text-sm font-medium">Description</label>
        <textarea
          className="w-full p-2 border rounded-lg min-h-[100px]"
          placeholder="Description de l'ebook"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />
      </div>
      <div>
        <label className="text-sm font-medium">Prix (€)</label>
        <Input
          type="number"
          placeholder="0"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
        />
        <p className="text-xs text-slate-500 mt-1">Mettre 0 pour un ebook gratuit</p>
      </div>
      {!isEdit && (
        <div>
          <label className="text-sm font-medium">URL du fichier PDF *</label>
          <Input
            placeholder="https://..."
            value={formData.fileUrl}
            onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
          />
          <p className="text-xs text-slate-500 mt-1">URL S3 ou lien direct vers le PDF</p>
        </div>
      )}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="visible"
          checked={formData.visible === 1}
          onChange={(e) => setFormData({ ...formData, visible: e.target.checked ? 1 : 0 })}
          className="w-4 h-4"
        />
        <label htmlFor="visible" className="text-sm font-medium">Visible sur le site</label>
      </div>
      <Button
        className="w-full"
        onClick={isEdit ? handleUpdate : handleCreate}
        disabled={createMutation.isPending || updateMutation.isPending}
      >
        {createMutation.isPending || updateMutation.isPending ? 'En cours...' : isEdit ? 'Mettre à jour' : 'Créer'}
      </Button>
    </div>
  );

  return (
    <AdminLayout currentPage="ebooks">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Gestion des Ebooks</h2>
          <Button onClick={() => { setFormData(initialFormData); setIsCreateOpen(true); }}>
            <Plus size={18} className="mr-2" />
            Ajouter un Ebook
          </Button>
        </div>

        {/* Ebooks Grid */}
        {isLoading ? (
          <div className="text-center py-8 text-slate-500">Chargement...</div>
        ) : ebooks && ebooks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ebooks.map((ebook) => (
              <Card key={ebook.id} className={ebook.visible === 0 ? 'opacity-60' : ''}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{ebook.title}</CardTitle>
                      <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                        {ebook.description || 'Pas de description'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleToggleVisibility(ebook.id)}
                      className="p-1 hover:bg-slate-200 rounded"
                      disabled={toggleVisibilityMutation.isPending}
                    >
                      {ebook.visible === 1 ? (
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
                      <p className="text-lg font-bold">
                        {parseFloat(ebook.price || '0') === 0 ? 'Gratuit' : `€${ebook.price}`}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Demandes</p>
                      <p className="text-lg font-bold flex items-center gap-1">
                        <Download size={18} />
                        {ebook.downloadCount || 0}
                      </p>
                    </div>
                  </div>

                  {ebook.fileUrl && (
                    <a
                      href={ebook.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <ExternalLink size={14} />
                      Voir le fichier
                    </a>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEdit(ebook)}
                    >
                      <Edit2 size={16} className="mr-1" />
                      Modifier
                    </Button>
                    {deleteConfirmId === ebook.id ? (
                      <div className="flex gap-1">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(ebook.id)}
                          disabled={deleteMutation.isPending}
                        >
                          Confirmer
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteConfirmId(null)}
                        >
                          <X size={14} />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteConfirmId(ebook.id)}
                      >
                        <Trash2 size={16} className="text-red-600" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500">Aucun ebook</div>
        )}

        {/* Create Dialog */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Nouvel Ebook</DialogTitle>
              <DialogDescription>Remplissez les informations ci-dessous</DialogDescription>
            </DialogHeader>
            <EbookForm />
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Modifier l'Ebook</DialogTitle>
              <DialogDescription>Modifiez les informations ci-dessous</DialogDescription>
            </DialogHeader>
            <EbookForm isEdit />
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
