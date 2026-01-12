import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import { Eye, TrendingUp, DollarSign, Users, Download, BookOpen } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

export default function AdminAnalytics() {
  const [period, setPeriod] = useState('7days');

  const getPeriodDates = () => {
    const end = new Date();
    const start = new Date();
    switch (period) {
      case '7days':
        start.setDate(start.getDate() - 7);
        break;
      case '30days':
        start.setDate(start.getDate() - 30);
        break;
      case '90days':
        start.setDate(start.getDate() - 90);
        break;
      default:
        start.setDate(start.getDate() - 7);
    }
    return { startDate: start, endDate: end };
  };

  const { startDate, endDate } = getPeriodDates();

  const { data: dashboardStats, isLoading: loadingStats } = trpc.admin.getDashboardStats.useQuery();
  const { data: analyticsData, isLoading: loadingAnalytics } = trpc.admin.getAnalytics.useQuery({
    startDate,
    endDate,
  });
  const { data: ebooksData } = trpc.admin.getEbooks.useQuery();

  const stats = [
    {
      title: 'Visiteurs Totaux',
      value: dashboardStats?.visitors?.toLocaleString() || '0',
      change: dashboardStats?.visitorsChange
        ? `${dashboardStats.visitorsChange > 0 ? '+' : ''}${dashboardStats.visitorsChange.toFixed(1)}%`
        : '-',
      icon: Eye,
      color: 'bg-blue-100 text-blue-600',
      positive: (dashboardStats?.visitorsChange || 0) >= 0,
    },
    {
      title: 'Conversions',
      value: dashboardStats?.conversions?.toLocaleString() || '0',
      change: dashboardStats?.conversionsChange
        ? `${dashboardStats.conversionsChange > 0 ? '+' : ''}${dashboardStats.conversionsChange.toFixed(1)}%`
        : '-',
      icon: TrendingUp,
      color: 'bg-green-100 text-green-600',
      positive: (dashboardStats?.conversionsChange || 0) >= 0,
    },
    {
      title: 'Revenus Totaux',
      value: `€${(dashboardStats?.revenue || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })}`,
      change: dashboardStats?.revenueChange
        ? `${dashboardStats.revenueChange > 0 ? '+' : ''}${dashboardStats.revenueChange.toFixed(1)}%`
        : '-',
      icon: DollarSign,
      color: 'bg-purple-100 text-purple-600',
      positive: (dashboardStats?.revenueChange || 0) >= 0,
    },
    {
      title: 'Nouveaux Prospects',
      value: dashboardStats?.newProspects?.toLocaleString() || '0',
      change: dashboardStats?.prospectsChange
        ? `${dashboardStats.prospectsChange > 0 ? '+' : ''}${dashboardStats.prospectsChange.toFixed(1)}%`
        : '-',
      icon: Users,
      color: 'bg-orange-100 text-orange-600',
      positive: (dashboardStats?.prospectsChange || 0) >= 0,
    },
  ];

  const ebooks = ebooksData || [];

  const handleExportReport = () => {
    const reportData = {
      period,
      generatedAt: new Date().toISOString(),
      stats: {
        visitors: dashboardStats?.visitors || 0,
        conversions: dashboardStats?.conversions || 0,
        revenue: dashboardStats?.revenue || 0,
        prospects: dashboardStats?.newProspects || 0,
      },
      ebooks: ebooks.map((e: any) => ({
        title: e.title,
        downloads: e.downloadCount || 0,
      })),
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport_analytics_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Rapport exporté');
  };

  return (
    <AdminLayout currentPage="analytics">
      <div className="space-y-6">
        {/* Period Selector */}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Analytics</h2>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">7 derniers jours</SelectItem>
              <SelectItem value="30days">30 derniers jours</SelectItem>
              <SelectItem value="90days">90 derniers jours</SelectItem>
            </SelectContent>
          </Select>
        </div>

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
                  <div className="text-2xl font-bold">{loadingStats ? '...' : stat.value}</div>
                  <p
                    className={`text-xs mt-1 ${stat.positive ? 'text-green-600' : 'text-red-600'}`}
                  >
                    {stat.change} par rapport à la période précédente
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Revenue Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Répartition des Revenus</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                    <span>Masterclass</span>
                  </div>
                  <span className="font-semibold">
                    €{(dashboardStats?.revenueByType?.masterclass || 0).toLocaleString('fr-FR', {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                    <span>Rendez-vous</span>
                  </div>
                  <span className="font-semibold">
                    €{(dashboardStats?.revenueByType?.appointment || 0).toLocaleString('fr-FR', {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-purple-600 rounded-full"></div>
                    <span>Autres</span>
                  </div>
                  <span className="font-semibold">
                    €{(dashboardStats?.revenueByType?.other || 0).toLocaleString('fr-FR', {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Ebooks */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen size={20} />
                Top Ebooks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ebooks.length === 0 ? (
                  <p className="text-slate-500 text-center py-4">Aucun ebook</p>
                ) : (
                  ebooks
                    .sort((a: any, b: any) => (b.downloadCount || 0) - (a.downloadCount || 0))
                    .slice(0, 5)
                    .map((ebook: any) => (
                      <div
                        key={ebook.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{ebook.title}</p>
                          <p className="text-sm text-slate-600 flex items-center gap-1">
                            <Download size={14} />
                            {ebook.downloadCount || 0} demandes
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            ebook.visible ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {ebook.visible ? 'Visible' : 'Masqué'}
                        </span>
                      </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Daily Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Données Journalières</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingAnalytics ? (
              <div className="text-center py-8 text-slate-500">Chargement...</div>
            ) : !analyticsData || analyticsData.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                Pas de données pour cette période
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b bg-slate-50">
                    <tr>
                      <th className="text-left py-3 px-4 font-semibold">Date</th>
                      <th className="text-left py-3 px-4 font-semibold">Visiteurs</th>
                      <th className="text-left py-3 px-4 font-semibold">Conversions</th>
                      <th className="text-left py-3 px-4 font-semibold">Revenus</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analyticsData.map((day: any) => (
                      <tr key={day.id} className="border-b hover:bg-slate-50">
                        <td className="py-3 px-4">
                          {new Date(day.date).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="py-3 px-4">{day.visitors || 0}</td>
                        <td className="py-3 px-4">{day.conversions || 0}</td>
                        <td className="py-3 px-4 font-semibold">
                          €{parseFloat(day.revenue || 0).toLocaleString('fr-FR', {
                            minimumFractionDigits: 2,
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Reporting */}
        <Card>
          <CardHeader>
            <CardTitle>Exporter un Rapport</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Générez un rapport détaillé des analytics pour la période sélectionnée.
              </p>
              <Button onClick={handleExportReport}>
                <Download size={18} className="mr-2" />
                Exporter le Rapport
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
