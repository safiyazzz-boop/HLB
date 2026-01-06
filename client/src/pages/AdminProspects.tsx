import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { Download, Plus, Edit2, Trash2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function AdminProspects() {
  const [page, setPage] = useState(1);
  const [selectedProspects, setSelectedProspects] = useState<number[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    company: '',
    industry: '',
  });

  const { data: prospectsData, isLoading, refetch } = trpc.admin.getProspects.useQuery({
    page,
    limit: 20,
    status: statusFilter || undefined,
    source: sourceFilter || undefined,
  });

  const createProspectMutation = trpc.admin.createProspect.useMutation({
    onSuccess: () => {
      toast.success('Prospect créé avec succès');
      setFormData({ email: '', firstName: '', lastName: '', phone: '', company: '', industry: '' });
      setShowAddModal(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de la création');
    },
  });

  const deleteProspectMutation = trpc.admin.deleteProspect.useMutation({
    onSuccess: () => {
      toast.success('Prospect supprimé');
      refetch();
    },
    onError: (error) => {
      toast.error('Erreur lors de la suppression');
    },
  });

  const handleSelectAll = () => {
    if (selectedProspects.length === (prospectsData?.data.length || 0)) {
      setSelectedProspects([]);
    } else {
      setSelectedProspects((prospectsData?.data || []).map((p) => p.id));
    }
  };

  const handleSelectProspect = (id: number) => {
    setSelectedProspects((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const exportCSVMutation = trpc.admin.exportProspectsCSV.useMutation({
    onSuccess: (result) => {
      const blob = new Blob([result.csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Export réussi');
    },
    onError: () => {
      toast.error('Erreur lors de l\'export');
    },
  });

  const handleExportCSV = () => {
    if (selectedProspects.length === 0) {
      toast.error('Sélectionnez au moins un prospect');
      return;
    }
    exportCSVMutation.mutate({ prospectIds: selectedProspects });
  };

  const handleCreateProspect = async () => {
    if (!formData.email) {
      toast.error('L\'email est requis');
      return;
    }
    createProspectMutation.mutate({
      email: formData.email,
      firstName: formData.firstName || undefined,
      lastName: formData.lastName || undefined,
      phone: formData.phone || undefined,
      company: formData.company || undefined,
      industry: formData.industry || undefined,
      source: 'manual',
    });
  };

  const handleDeleteProspect = (prospectId: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce prospect ?')) {
      deleteProspectMutation.mutate({ prospectId });
    }
  };

  const prospects = prospectsData?.data || [];

  return (
    <AdminLayout currentPage="prospects">
      <div className="space-y-6">
        {/* Header with Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex flex-col md:flex-row gap-3 flex-1">
            <Input
              placeholder="Filtrer par statut..."
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="md:w-48"
            />
            <Input
              placeholder="Filtrer par source..."
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPage(1);
              }}
              className="md:w-48"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
              <DialogTrigger asChild>
                <Button className="flex-1 md:flex-none">
                  <Plus size={18} className="mr-2" />
                  Ajouter
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ajouter un prospect</DialogTitle>
                  <DialogDescription>Remplissez les informations du prospect</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="Email *"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  <Input
                    placeholder="Prénom"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  />
                  <Input
                    placeholder="Nom"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  />
                  <Input
                    placeholder="Téléphone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                  <Input
                    placeholder="Entreprise"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                  <Input
                    placeholder="Secteur"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  />
                  <Button onClick={handleCreateProspect} disabled={createProspectMutation.isPending}>
                    {createProspectMutation.isPending ? 'Création...' : 'Créer'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Button
              onClick={handleExportCSV}
              disabled={selectedProspects.length === 0}
              variant="outline"
              className="flex-1 md:flex-none"
            >
              <Download size={18} className="mr-2" />
              Export CSV ({selectedProspects.length})
            </Button>
          </div>
        </div>

        {/* Prospects Table */}
        <Card>
          <CardHeader>
            <CardTitle>Prospects / Clients ({prospectsData?.total || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-slate-500">Chargement...</div>
            ) : prospects.length === 0 ? (
              <div className="text-center py-8 text-slate-500">Aucun prospect trouvé</div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-slate-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold">
                          <Checkbox
                            checked={selectedProspects.length === prospects.length && prospects.length > 0}
                            onChange={handleSelectAll}
                          />
                        </th>
                        <th className="text-left py-3 px-4 font-semibold">Email</th>
                        <th className="text-left py-3 px-4 font-semibold">Nom</th>
                        <th className="text-left py-3 px-4 font-semibold">Entreprise</th>
                        <th className="text-left py-3 px-4 font-semibold">Source</th>
                        <th className="text-left py-3 px-4 font-semibold">Statut</th>
                        <th className="text-left py-3 px-4 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prospects.map((prospect) => (
                        <tr key={prospect.id} className="border-b hover:bg-slate-50">
                          <td className="py-3 px-4">
                            <Checkbox
                              checked={selectedProspects.includes(prospect.id)}
                              onChange={() => handleSelectProspect(prospect.id)}
                            />
                          </td>
                          <td className="py-3 px-4">{prospect.email}</td>
                          <td className="py-3 px-4">
                            {prospect.firstName} {prospect.lastName}
                          </td>
                          <td className="py-3 px-4">{prospect.company || '-'}</td>
                          <td className="py-3 px-4">
                            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-semibold">
                              {prospect.source || 'N/A'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-1 rounded text-xs font-semibold ${
                                prospect.status === 'client'
                                  ? 'bg-green-100 text-green-700'
                                  : prospect.status === 'qualified'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}
                            >
                              {prospect.status || 'prospect'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <button className="p-1 hover:bg-slate-200 rounded">
                                <Edit2 size={16} className="text-blue-600" />
                              </button>
                              <button
                                onClick={() => handleDeleteProspect(prospect.id)}
                                className="p-1 hover:bg-slate-200 rounded"
                              >
                                <Trash2 size={16} className="text-red-600" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <p className="text-sm text-slate-600">
                    Page {prospectsData?.page} of {prospectsData?.pages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                    >
                      Précédent
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page + 1)}
                      disabled={page >= (prospectsData?.pages || 1)}
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
