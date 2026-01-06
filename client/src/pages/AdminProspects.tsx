import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { Download, Plus, Edit2, Trash2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

export default function AdminProspects() {
  const [page, setPage] = useState(1);
  const [selectedProspects, setSelectedProspects] = useState<number[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<string>('');

  // TODO: Récupérer les données via tRPC
  const prospects = [
    {
      id: 1,
      email: 'sarah@example.com',
      firstName: 'Sarah',
      lastName: 'Connor',
      phone: '+33612345678',
      company: 'Tech Corp',
      industry: 'Technology',
      source: 'website',
      status: 'client',
      createdAt: '2024-10-26',
    },
    {
      id: 2,
      email: 'michael@example.com',
      firstName: 'Michael',
      lastName: 'Chen',
      phone: '+33687654321',
      company: 'Finance Inc',
      industry: 'Finance',
      source: 'referral',
      status: 'qualified',
      createdAt: '2024-10-25',
    },
    {
      id: 3,
      email: 'emily@example.com',
      firstName: 'Emily',
      lastName: 'Davis',
      phone: '+33698765432',
      company: 'Marketing Pro',
      industry: 'Marketing',
      source: 'masterclass',
      status: 'prospect',
      createdAt: '2024-10-24',
    },
  ];

  const handleSelectAll = () => {
    if (selectedProspects.length === prospects.length) {
      setSelectedProspects([]);
    } else {
      setSelectedProspects(prospects.map((p) => p.id));
    }
  };

  const handleSelectProspect = (id: number) => {
    setSelectedProspects((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleExportCSV = () => {
    // TODO: Implémenter l'export CSV via tRPC
    const headers = ['Email', 'Prénom', 'Nom', 'Téléphone', 'Entreprise', 'Secteur', 'Source', 'Statut', 'Date'];
    const rows = prospects
      .filter((p) => selectedProspects.includes(p.id))
      .map((p) => [
        p.email,
        p.firstName,
        p.lastName,
        p.phone,
        p.company,
        p.industry,
        p.source,
        p.status,
        p.createdAt,
      ]);

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prospects_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout currentPage="prospects">
      <div className="space-y-6">
        {/* Header with Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex flex-col md:flex-row gap-3 flex-1">
            <Input
              placeholder="Filtrer par statut..."
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="md:w-48"
            />
            <Input
              placeholder="Filtrer par source..."
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="md:w-48"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <Button variant="outline" className="flex-1 md:flex-none">
              <Plus size={18} className="mr-2" />
              Ajouter
            </Button>
            <Button
              onClick={handleExportCSV}
              disabled={selectedProspects.length === 0}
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
            <CardTitle>Prospects / Clients</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-slate-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold">
                      <Checkbox
                        checked={selectedProspects.length === prospects.length}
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
                      <td className="py-3 px-4">{prospect.company}</td>
                      <td className="py-3 px-4">
                        <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-semibold">
                          {prospect.source}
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
                          {prospect.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button className="p-1 hover:bg-slate-200 rounded">
                            <Edit2 size={16} className="text-blue-600" />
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

            {/* Pagination */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <p className="text-sm text-slate-600">Page {page} of 10</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(Math.max(1, page - 1))}>
                  Précédent
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage(page + 1)}>
                  Suivant
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
