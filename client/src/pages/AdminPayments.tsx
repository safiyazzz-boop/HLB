import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { useState } from 'react';

export default function AdminPayments() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string | undefined>();
  const { data: payments } = trpc.admin.getPayments.useQuery({ page, limit: 20, status });

  return (
    <AdminLayout currentPage="payments">
      <Card>
        <CardHeader>
          <CardTitle>Paiements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b">
                <tr>
                  <th className="text-left py-2 px-4">ID</th>
                  <th className="text-left py-2 px-4">Montant</th>
                  <th className="text-left py-2 px-4">Statut</th>
                  <th className="text-left py-2 px-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {payments && payments.data.length > 0 ? (
                  payments.data.map((payment: any) => (
                    <tr key={payment.id} className="border-b">
                      <td className="py-3 px-4">{payment.id}</td>
                      <td className="py-3 px-4">€{(payment.amount_cents / 100).toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          payment.status === 'succeeded' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {payment.createdAt ? new Date(payment.createdAt).toLocaleDateString('fr-FR') : '-'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-500">
                      Aucun paiement
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
