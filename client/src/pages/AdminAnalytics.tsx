import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, TrendingUp, DollarSign } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function AdminAnalytics() {
  const [period, setPeriod] = useState('7days');

  const stats = [
    {
      title: 'Visiteurs Totaux',
      value: '8,234',
      change: '+12%',
      icon: Eye,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Taux de Conversion',
      change: '+1.2%',
      value: '5.4%',
      icon: TrendingUp,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Revenus Totaux',
      value: '€12,450',
      change: '+15%',
      icon: DollarSign,
      color: 'bg-purple-100 text-purple-600',
    },
  ];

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
              <SelectItem value="custom">Personnalisé</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                  <p className="text-xs text-green-600 mt-1">{stat.change} par rapport à la période précédente</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Visitors Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Visiteurs par Jour</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-slate-50 rounded-lg flex items-center justify-center text-slate-500">
                {/* TODO: Ajouter graphique Chart.js */}
                Graphique à venir
              </div>
            </CardContent>
          </Card>

          {/* Conversions Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Conversions par Jour</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-slate-50 rounded-lg flex items-center justify-center text-slate-500">
                {/* TODO: Ajouter graphique Chart.js */}
                Graphique à venir
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Ebook Downloads */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Ebook Downloads Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Téléchargements Ebook</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-slate-50 rounded-lg flex items-center justify-center text-slate-500">
                {/* TODO: Ajouter graphique camembert */}
                Graphique à venir
              </div>
            </CardContent>
          </Card>

          {/* Top Ebooks Table */}
          <Card>
            <CardHeader>
              <CardTitle>Top Ebooks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { title: 'Guide Fiscalité SASU', downloads: 3705, conversion: '6.2%' },
                  { title: 'Financement Privé', downloads: 2880, conversion: '5.1%' },
                  { title: 'Levée de Fonds', downloads: 1645, conversion: '4.8%' },
                ].map((ebook, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{ebook.title}</p>
                      <p className="text-sm text-slate-600">{ebook.downloads} téléchargements</p>
                    </div>
                    <p className="text-sm font-semibold text-green-600">{ebook.conversion}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reporting */}
        <Card>
          <CardHeader>
            <CardTitle>Rapport Mensuel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Générez un rapport détaillé des analytics pour une période donnée.
              </p>
              <Button>Générer un Rapport PDF</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
