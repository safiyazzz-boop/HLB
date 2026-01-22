import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';

export default function AdminProspects() {
  const [page, setPage] = useState(1);
  const { data: prospectsList } = trpc.admin.getProspects.useQuery({ page, limit: 20 });
  const deleteProspectMutation = trpc.admin.deleteProspect.useMutation();

  const handleDelete = async (prospectId: number) => {
    if (confirm('Êtes-vous sûr ?')) {
      await deleteProspectMutation.mutateAsync({ prospectId });
    }
  };

  return (
    <AdminLayout currentPage="prospects">
      <div className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Prospects</CardTitle>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Ajouter
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b">
                  <tr>
                    <th className="text-left py-2 px-4">Email</th>
                    <th className="text-left py-2 px-4">Nom</th>
                    <th className="text-left py-2 px-4">Entreprise</th>
                    <th className="text-left py-2 px-4">Statut</th>
                    <th className="text-left py-2 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {prospectsList && prospectsList.data.length > 0 ? (
                    prospectsList.data.map((prospect: any) => (
                      <tr key={prospect.id} className="border-b hover:bg-slate-50">
                        <td className="py-3 px-4">{prospect.email}</td>
                        <td className="py-3 px-4">{prospect.firstName || '-'}</td>
                        <td className="py-3 px-4">{prospect.company || '-'}</td>
                        <td className="py-3 px-4">{prospect.status || '-'}</td>
                        <td className="py-3 px-4">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(prospect.id)}
                            disabled={deleteProspectMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        Aucun prospect
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
