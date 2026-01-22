import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, TrendingUp, DollarSign, Eye } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useMemo } from 'react';

const ACTION_TYPE_LABELS: Record<string, string> = {
  'ebook_request': 'Demande Ebook',
  'ebook_download': 'Téléchargement Ebook',
  'contact_message': 'Message Contact',
  'masterclass_registration': 'Inscription Masterclass',
  'appointment': 'Rendez-vous',
  'payment': 'Paiement',
};

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  'Validé': { bg: 'bg-green-100', text: 'text-green-700' },
  'Complété': { bg: 'bg-green-100', text: 'text-green-700' },
  'En Attente': { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  'Échoué': { bg: 'bg-red-100', text: 'text-red-700' },
};

export default function AdminDashboard() {
  const { data: dashboardStats, isLoading } = trpc.admin.getDashboardStats.useQuery();

  const stats = [
    {
      title: 'Total Prospects',
      value: dashboardStats?.totalProspects?.toLocaleString() || '0',
      change: '+0%',
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Inscriptions Masterclass',
      value: dashboardStats?.totalRegistrations?.toString() || '0',
      change: '+0%',
      icon: TrendingUp,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Revenus Total',
      value: `€${(dashboardStats?.totalRevenue || 0).toFixed(2)}`,
      change: '+0%',
      icon: DollarSign,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Activités',
      value: dashboardStats?.recentActivity?.length?.toString() || '0',
      change: '+0%',
      icon: Eye,
      color: 'bg-orange-100 text-orange-600',
    },
  ];

  if (isLoading) {
    return (
      <AdminLayout currentPage="dashboard">
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="h-4 w-20 bg-slate-200 rounded animate-pulse"></div>
                  <div className="h-10 w-10 bg-slate-200 rounded animate-pulse"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-8 w-16 bg-slate-200 rounded animate-pulse"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout currentPage="dashboard">
      <div className="space-y-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            const isPositive = stat.change.startsWith('+');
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
                  <p className={`text-xs mt-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change}
                  </p>
                </CardContent>
              </Card>
            );
          })}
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
                    <th className="text-left py-2 px-4 font-semibold">Détails</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardStats?.recentActivity && dashboardStats.recentActivity.length > 0 ? (
                    dashboardStats.recentActivity.map((activity: any) => {
                      return (
                        <tr key={activity.id} className="border-b hover:bg-slate-50">
                          <td className="py-3 px-4">
                            {activity.actionDate
                              ? new Date(activity.actionDate).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })
                              : '-'}
                          </td>
                          <td className="py-3 px-4">
                            {ACTION_TYPE_LABELS[activity.actionType] || activity.actionType}
                          </td>
                          <td className="py-3 px-4">{activity.details || '-'}</td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-slate-500">
                        Aucune activité récente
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
