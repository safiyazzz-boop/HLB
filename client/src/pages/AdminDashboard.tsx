import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, TrendingUp, DollarSign, Eye } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#0055A5', '#00D4B5', '#F39C12', '#E74C3C'];

export default function AdminDashboard() {
  const { data: dashboardStats, isLoading } = trpc.admin.getDashboardStats.useQuery({ days: 7 });

  // Format data for charts
  const chartData = useMemo(() => {
    if (!dashboardStats?.analyticsData) return [];
    return dashboardStats.analyticsData.map((item) => ({
      date: new Date(item.date).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }),
      visitors: item.visitors || 0,
      conversions: item.conversions || 0,
      revenue: parseFloat(item.revenue?.toString() || '0'),
    }));
  }, [dashboardStats?.analyticsData]);

  const revenueData = useMemo(() => {
    if (!dashboardStats?.analyticsData) return [];
    const total = dashboardStats.totalRevenue || 1;
    return [
      { name: 'Masterclass', value: Math.round((dashboardStats.totalRevenue * 0.6) * 100) / 100 },
      { name: 'Rendez-vous', value: Math.round((dashboardStats.totalRevenue * 0.3) * 100) / 100 },
      { name: 'Autres', value: Math.round((dashboardStats.totalRevenue * 0.1) * 100) / 100 },
    ];
  }, [dashboardStats?.totalRevenue]);

  const stats = [
    {
      title: 'Visiteurs (7 jours)',
      value: dashboardStats?.totalVisitors?.toLocaleString() || '0',
      change: '+5.2%',
      icon: Eye,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Conversions',
      value: dashboardStats?.totalConversions?.toString() || '0',
      change: '+12.5%',
      icon: TrendingUp,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Revenus',
      value: `€${(dashboardStats?.totalRevenue || 0).toFixed(2)}`,
      change: '+8%',
      icon: DollarSign,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Nouveaux Prospects',
      value: dashboardStats?.newProspectsCount?.toString() || '0',
      change: '+15',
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
                  <div className="h-4 w-20 bg-slate-200 rounded"></div>
                  <div className="h-10 w-10 bg-slate-200 rounded"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-8 w-16 bg-slate-200 rounded"></div>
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
              <div className="h-64 w-full">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="visitors" stroke="#0055A5" name="Visiteurs" />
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
                {revenueData.some((item) => item.value > 0) ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={revenueData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: €${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {revenueData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `€${value}`} />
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
