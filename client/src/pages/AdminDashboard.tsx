import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, TrendingUp, DollarSign, Eye } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#0055A5', '#00D4B5', '#F39C12', '#E74C3C'];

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
  const { data: dashboardStats, isLoading } = trpc.admin.getDashboardStats.useQuery({ days: 30 });

  // Format data for visitor chart
  const chartData = useMemo(() => {
    if (!dashboardStats?.analyticsData) return [];
    return [...dashboardStats.analyticsData].reverse().map((item) => ({
      date: new Date(item.date).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }),
      visitors: item.visitors || 0,
      conversions: item.conversions || 0,
    }));
  }, [dashboardStats?.analyticsData]);

  // Format data for revenue pie chart
  const revenueData = useMemo(() => {
    if (!dashboardStats?.revenueBreakdown) return [];
    const { masterclass, appointment, other } = dashboardStats.revenueBreakdown;
    const data = [];
    if (masterclass > 0) data.push({ name: 'Masterclass', value: masterclass });
    if (appointment > 0) data.push({ name: 'Rendez-vous', value: appointment });
    if (other > 0) data.push({ name: 'Autres', value: other });
    return data;
  }, [dashboardStats?.revenueBreakdown]);

  const stats = [
    {
      title: 'Visiteurs (30 jours)',
      value: dashboardStats?.totalVisitors?.toLocaleString() || '0',
      change: dashboardStats?.visitorsChange || '0%',
      icon: Eye,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Conversions',
      value: dashboardStats?.totalConversions?.toString() || '0',
      change: dashboardStats?.conversionsChange || '0%',
      icon: TrendingUp,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Revenus (30 jours)',
      value: `€${(dashboardStats?.totalRevenue || 0).toFixed(2)}`,
      change: dashboardStats?.revenueChange || '0%',
      icon: DollarSign,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Nouveaux Prospects',
      value: dashboardStats?.newProspectsCount?.toString() || '0',
      change: dashboardStats?.prospectsChange || '0%',
      icon: Users,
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
                    {stat.change} par rapport à la semaine dernière
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Revenue Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenus depuis le debut de l'annee</CardTitle>
              <DollarSign className="h-4 w-4 text-slate-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{(dashboardStats?.revenueYear || 0).toFixed(2)}</div>
              <p className="text-xs text-slate-500 mt-1">Depuis 01/01/2026</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenus depuis le debut de l'activite</CardTitle>
              <DollarSign className="h-4 w-4 text-slate-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{(dashboardStats?.revenueActivity || 0).toFixed(2)}</div>
              <p className="text-xs text-slate-500 mt-1">Depuis 01/01/2026</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenus (30 jours)</CardTitle>
              <DollarSign className="h-4 w-4 text-slate-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{(dashboardStats?.totalRevenue || 0).toFixed(2)}</div>
              <p className="text-xs text-slate-500 mt-1">Derniers 30 jours</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Visitor Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Tendance des Visiteurs (30 jours)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="visitors" stroke="#0055A5" name="Visiteurs" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full bg-slate-50 rounded-lg flex items-center justify-center text-slate-500">
                    Pas de données disponibles
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Revenue Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Répartition des Revenus</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                {revenueData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={revenueData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: €${value.toFixed(2)}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {revenueData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => `€${value.toFixed(2)}`} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full bg-slate-50 rounded-lg flex items-center justify-center text-slate-500">
                    Pas de données disponibles
                  </div>
                )}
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
                  {dashboardStats?.recentActivity && dashboardStats.recentActivity.length > 0 ? (
                    dashboardStats.recentActivity.map((activity) => {
                      const statusStyle = STATUS_STYLES[activity.status] || STATUS_STYLES['Complété'];
                      return (
                        <tr key={activity.id} className="border-b hover:bg-slate-50">
                          <td className="py-3 px-4">
                            {activity.date 
                              ? new Date(activity.date).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : '-'}
                          </td>
                          <td className="py-3 px-4">
                            {ACTION_TYPE_LABELS[activity.type] || activity.type}
                          </td>
                          <td className="py-3 px-4">{activity.user}</td>
                          <td className="py-3 px-4">
                            <span className={`${statusStyle.bg} ${statusStyle.text} px-3 py-1 rounded-full text-xs font-semibold`}>
                              {activity.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-500">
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
