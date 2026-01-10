import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Eye, Download } from 'lucide-react';

export default function AdminPayments() {
  // TODO: Récupérer les données via tRPC
  const payments = [
    {
      id: 1,
      email: 'sarah@example.com',
      type: 'Masterclass',
      amount: '€39',
      date: '2024-10-26',
      status: 'completed',
      reference: 'PAY-001',
    },
    {
      id: 2,
      email: 'michael@example.com',
      type: 'Rendez-vous Privé',
      amount: '€199',
      date: '2024-10-25',
      status: 'completed',
      reference: 'PAY-002',
    },
    {
      id: 3,
      email: 'emily@example.com',
      type: 'Masterclass',
      amount: '€39',
      date: '2024-10-24',
      status: 'pending',
      reference: 'PAY-003',
    },
  ];

  return (
    <AdminLayout currentPage="payments">
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex gap-4">
          <Input placeholder="Rechercher par email..." className="max-w-xs" />
          <Input placeholder="Rechercher par référence..." className="max-w-xs" />
        </div>

        {/* Payments Table */}
        <Card>
          <CardHeader>
            <CardTitle>Historique des Paiements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-slate-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold">Référence</th>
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
                      <td className="py-3 px-4 font-medium">{payment.reference}</td>
                      <td className="py-3 px-4">{payment.email}</td>
                      <td className="py-3 px-4">{payment.type}</td>
                      <td className="py-3 px-4 font-semibold">{payment.amount}</td>
                      <td className="py-3 px-4">{payment.date}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            payment.status === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {payment.status === 'completed' ? 'Complété' : 'En Attente'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button className="p-1 hover:bg-slate-200 rounded">
                          <Eye size={16} className="text-blue-600" />
                        </button>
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
