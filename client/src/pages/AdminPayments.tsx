import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { Eye, Download, ExternalLink, Search, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

const STATUSES = [
  { value: 'completed', label: 'Complété', color: 'bg-green-100 text-green-700' },
  { value: 'pending', label: 'En attente', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'failed', label: 'Échoué', color: 'bg-red-100 text-red-700' },
  { value: 'refunded', label: 'Remboursé', color: 'bg-slate-100 text-slate-700' },
];

export default function AdminPayments() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  const { data: paymentsData, isLoading } = trpc.admin.getPayments.useQuery({
    page,
    limit: 20,
    status: statusFilter || undefined,
    search: searchQuery || undefined,
  });

  const payments = paymentsData?.data || [];

  const getStatusStyle = (status: string) => {
    const found = STATUSES.find((s) => s.value === status);
    return found?.color || 'bg-slate-100 text-slate-700';
  };

  const getStatusLabel = (status: string) => {
    const found = STATUSES.find((s) => s.value === status);
    return found?.label || status;
  };

  const parseMetadata = (metadata: string | null) => {
    if (!metadata) return null;
    try {
      return JSON.parse(metadata);
    } catch {
      return null;
    }
  };

  const getPaymentType = (payment: any) => {
    const meta = parseMetadata(payment.metadata);
    if (meta?.type === 'masterclass') return 'Masterclass';
    if (meta?.type === 'appointment') return 'Rendez-vous';
    return 'Autre';
  };

  const formatAmount = (amount: string | number, currency: string = 'EUR') => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(num);
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleExportCSV = () => {
    if (!payments.length) {
      toast.error('Aucun paiement à exporter');
      return;
    }

    const headers = ['ID', 'Email', 'Type', 'Montant', 'Devise', 'Statut', 'Date', 'Session ID'];
    const rows = payments.map((p) => [
      p.id,
      p.email,
      getPaymentType(p),
      p.amount,
      p.currency || 'EUR',
      p.status,
      p.createdAt ? new Date(p.createdAt).toISOString() : '',
      p.sessionId || '',
    ]);

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paiements_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Export réussi');
  };

  // Calculate totals
  const totalAmount = payments
    .filter((p) => p.status === 'completed')
    .reduce((sum, p) => sum + parseFloat(p.amount || '0'), 0);

  return (
    <AdminLayout currentPage="payments">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600">Total des paiements</p>
              <p className="text-2xl font-bold">{paymentsData?.total || 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600">Revenus (page actuelle)</p>
              <p className="text-2xl font-bold text-green-600">{formatAmount(totalAmount)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600">Complétés</p>
              <p className="text-2xl font-bold">
                {payments.filter((p) => p.status === 'completed').length}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex flex-col md:flex-row gap-3 flex-1">
            <div className="relative md:w-64">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Rechercher par email..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="pl-10"
              />
            </div>
            <select
              className="p-2 border rounded-lg md:w-48"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Tous les statuts</option>
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          <Button onClick={handleExportCSV} variant="outline">
            <Download size={18} className="mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Payments Table */}
        <Card>
          <CardHeader>
            <CardTitle>Historique des Paiements</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-slate-500">Chargement...</div>
            ) : payments.length === 0 ? (
              <div className="text-center py-8 text-slate-500">Aucun paiement trouvé</div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-slate-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold">ID</th>
                        <th className="text-left py-3 px-4 font-semibold">Email</th>
                        <th className="text-left py-3 px-4 font-semibold">Type</th>
                        <th className="text-left py-3 px-4 font-semibold">Montant</th>
                        <th className="text-left py-3 px-4 font-semibold">Date</th>
                        <th className="text-left py-3 px-4 font-semibold">Statut</th>
                        <th className="text-left py-3 px-4 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((payment) => (
                        <tr key={payment.id} className="border-b hover:bg-slate-50">
                          <td className="py-3 px-4 font-mono text-xs">#{payment.id}</td>
                          <td className="py-3 px-4">{payment.email}</td>
                          <td className="py-3 px-4">{getPaymentType(payment)}</td>
                          <td className="py-3 px-4 font-semibold">
                            {formatAmount(payment.amount, payment.currency || 'EUR')}
                          </td>
                          <td className="py-3 px-4 text-slate-500">{formatDate(payment.createdAt)}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                                payment.status || 'pending'
                              )}`}
                            >
                              {getStatusLabel(payment.status || 'pending')}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => setSelectedPayment(payment)}
                              className="p-1 hover:bg-slate-200 rounded"
                            >
                              <Eye size={16} className="text-blue-600" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <p className="text-sm text-slate-600">
                    Page {paymentsData?.page} sur {paymentsData?.pages}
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
                      disabled={page >= (paymentsData?.pages || 1)}
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Payment Detail Dialog */}
        <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Détails du paiement #{selectedPayment?.id}</DialogTitle>
            </DialogHeader>
            {selectedPayment && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600">Email</p>
                    <p className="font-medium">{selectedPayment.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Montant</p>
                    <p className="font-medium text-lg">
                      {formatAmount(selectedPayment.amount, selectedPayment.currency || 'EUR')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Type</p>
                    <p className="font-medium">{getPaymentType(selectedPayment)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Statut</p>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                        selectedPayment.status || 'pending'
                      )}`}
                    >
                      {getStatusLabel(selectedPayment.status || 'pending')}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Date de création</p>
                    <p className="font-medium">{formatDate(selectedPayment.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Date de complétion</p>
                    <p className="font-medium">{formatDate(selectedPayment.completedAt)}</p>
                  </div>
                </div>

                {selectedPayment.sessionId && (
                  <div>
                    <p className="text-sm text-slate-600">Session ID Stripe</p>
                    <p className="font-mono text-xs bg-slate-100 p-2 rounded break-all">
                      {selectedPayment.sessionId}
                    </p>
                  </div>
                )}

                {selectedPayment.paymentIntentId && (
                  <div>
                    <p className="text-sm text-slate-600">Payment Intent ID</p>
                    <p className="font-mono text-xs bg-slate-100 p-2 rounded break-all">
                      {selectedPayment.paymentIntentId}
                    </p>
                  </div>
                )}

                {selectedPayment.customerId && (
                  <div>
                    <p className="text-sm text-slate-600">Customer ID</p>
                    <p className="font-mono text-xs bg-slate-100 p-2 rounded break-all">
                      {selectedPayment.customerId}
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t">
                  <a
                    href={`https://dashboard.stripe.com/payments/${selectedPayment.paymentIntentId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <ExternalLink size={14} />
                    Voir sur Stripe Dashboard
                  </a>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
