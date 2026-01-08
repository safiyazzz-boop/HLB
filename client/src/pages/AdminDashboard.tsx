import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, TrendingUp, DollarSign, Eye } from 'lucide-react';

export default function AdminDashboard() {
  // TODO: Récupérer les données via tRPC
  const stats = [
    {
      title: 'Visiteurs (7 jours)',
      value: '1,234',
      change: '+5.2%',
      icon: Eye,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Conversions',
      value: '45',
      change: '+12.5%',
      icon: TrendingUp,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Revenus',
      value: '€2,450',
      change: '+8%',
      icon: DollarSign,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Inscriptions',
      value: '89',
      change: '+15',
      icon: Users,
      color: 'bg-orange-100 text-orange-600',
    },
  ];

  return (
    <AdminLayout currentPage="dashboard">
      <div className="space-y-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <div className={`p-2 rounded-lg ${stat.color}`}>
                    <Icon size={20} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-green-600 mt-1">{stat.change} par rapport à la semaine dernière</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Visitor Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Tendance des Visiteurs (7 jours)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-slate-50 rounded-lg flex items-center justify-center text-slate-500">
                {/* TODO: Ajouter graphique Chart.js */}
                Graphique à venir
              </div>
            </CardContent>
          </Card>

          {/* Revenue Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Répartition des Revenus</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-slate-50 rounded-lg flex items-center justify-center text-slate-500">
                {/* TODO: Ajouter graphique camembert */}
                Graphique à venir
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Activité Récente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b">
                  <tr>
                    <th className="text-left py-2 px-4 font-semibold">Date</th>
                    <th className="text-left py-2 px-4 font-semibold">Type</th>
                    <th className="text-left py-2 px-4 font-semibold">Utilisateur</th>
                    <th className="text-left py-2 px-4 font-semibold">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {/* TODO: Récupérer les données via tRPC */}
                  <tr className="border-b hover:bg-slate-50">
                    <td className="py-3 px-4">26 Oct 2024, 10:30</td>
                    <td className="py-3 px-4">Nouvelle Inscription</td>
                    <td className="py-3 px-4">Sarah Connor</td>
                    <td className="py-3 px-4">
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                        Complété
                      </span>
                    </td>
                  </tr>
                  <tr className="border-b hover:bg-slate-50">
                    <td className="py-3 px-4">26 Oct 2024, 09:45</td>
                    <td className="py-3 px-4">Paiement Reçu</td>
                    <td className="py-3 px-4">Michael Chen</td>
                    <td className="py-3 px-4">
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                        Validé
                      </span>
                    </td>
                  </tr>
                  <tr className="border-b hover:bg-slate-50">
                    <td className="py-3 px-4">25 Oct 2024, 15:20</td>
                    <td className="py-3 px-4">Mise à jour du profil</td>
                    <td className="py-3 px-4">Emily Davis</td>
                    <td className="py-3 px-4">
                      <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-semibold">
                        En Attente
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
