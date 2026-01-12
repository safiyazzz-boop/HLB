import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar, Download, Mail, TrendingUp, Users, BookOpen, Euro, FileText } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function AdminReporting() {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(1);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const { data: report, isLoading, refetch } = trpc.admin.getReport.useQuery(
    { startDate, endDate },
    { enabled: !!startDate && !!endDate }
  );

  const exportCSVMutation = trpc.admin.exportReportCSV.useMutation({
    onSuccess: (data) => {
      // Créer et télécharger le fichier CSV
      const blob = new Blob([data.csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = data.filename;
      link.click();
      toast.success('Export CSV téléchargé');
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de l\'export');
    },
  });

  const sendReportEmailMutation = trpc.admin.sendMonthlyReportEmail.useMutation({
    onSuccess: () => {
      toast.success('Rapport envoyé par email');
    },
    onError: (error) => {
      toast.error(error.message || 'Erreur lors de l\'envoi');
    },
  });

  const handleExportCSV = () => {
    exportCSVMutation.mutate({ startDate, endDate });
  };

  const handleSendEmail = () => {
    sendReportEmailMutation.mutate();
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);

  const formatDate = (date: Date | string) =>
    new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // Raccourcis de période
  const setThisMonth = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(now.toISOString().split('T')[0]);
  };

  const setLastMonth = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 0);
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  };

  const setThisYear = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(now.toISOString().split('T')[0]);
  };

  return (
    <AdminLayout currentPage="reporting">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Reporting</h1>
            <p className="text-slate-500">Analysez vos performances et exportez vos données</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleExportCSV}
              variant="outline"
              disabled={exportCSVMutation.isPending || !report}
            >
              <Download size={16} className="mr-2" />
              Export CSV
            </Button>
            <Button
              onClick={handleSendEmail}
              disabled={sendReportEmailMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Mail size={16} className="mr-2" />
              Envoyer par email
            </Button>
          </div>
        </div>

        {/* Période */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="w-5 h-5" />
              Période
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4 items-end">
              <div>
                <label className="block text-sm font-medium mb-1">Date de début</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date de fin</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-40"
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={setThisMonth}>
                  Ce mois
                </Button>
                <Button variant="outline" size="sm" onClick={setLastMonth}>
                  Mois dernier
                </Button>
                <Button variant="outline" size="sm" onClick={setThisYear}>
                  Cette année
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="text-center py-12 text-slate-500">Chargement...</div>
        ) : report ? (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600 font-medium">Revenu Total</p>
                      <p className="text-2xl font-bold text-green-700">
                        {formatCurrency(report.revenue.total)}
                      </p>
                    </div>
                    <Euro className="w-10 h-10 text-green-500 opacity-50" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium">Masterclass</p>
                      <p className="text-2xl font-bold text-blue-700">
                        {formatCurrency(report.revenue.byType.masterclass)}
                      </p>
                    </div>
                    <Users className="w-10 h-10 text-blue-500 opacity-50" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-purple-600 font-medium">Rendez-vous</p>
                      <p className="text-2xl font-bold text-purple-700">
                        {formatCurrency(report.revenue.byType.appointment)}
                      </p>
                    </div>
                    <Calendar className="w-10 h-10 text-purple-500 opacity-50" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-orange-600 font-medium">Téléchargements</p>
                      <p className="text-2xl font-bold text-orange-700">
                        {report.ebooks.totalDownloads}
                      </p>
                    </div>
                    <BookOpen className="w-10 h-10 text-orange-500 opacity-50" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Détails Masterclass */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Users className="w-5 h-5 text-blue-600" />
                  Masterclass ({report.masterclasses.total})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {report.masterclasses.details.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-3 text-sm font-medium text-slate-600">Titre</th>
                          <th className="text-center py-2 px-3 text-sm font-medium text-slate-600">Date</th>
                          <th className="text-center py-2 px-3 text-sm font-medium text-slate-600">Inscrits</th>
                          <th className="text-right py-2 px-3 text-sm font-medium text-slate-600">Revenu</th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.masterclasses.details.map((mc) => (
                          <tr key={mc.id} className="border-b hover:bg-slate-50">
                            <td className="py-3 px-3 text-sm">{mc.title}</td>
                            <td className="py-3 px-3 text-sm text-center">{formatDate(mc.date)}</td>
                            <td className="py-3 px-3 text-sm text-center font-semibold text-blue-600">
                              {mc.registrations}
                            </td>
                            <td className="py-3 px-3 text-sm text-right font-semibold">
                              {formatCurrency(mc.revenue)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-slate-50 font-semibold">
                          <td className="py-3 px-3 text-sm">Total</td>
                          <td className="py-3 px-3 text-sm text-center">-</td>
                          <td className="py-3 px-3 text-sm text-center text-blue-600">
                            {report.masterclasses.details.reduce((sum, mc) => sum + mc.registrations, 0)}
                          </td>
                          <td className="py-3 px-3 text-sm text-right">
                            {formatCurrency(report.masterclasses.details.reduce((sum, mc) => sum + mc.revenue, 0))}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    Aucune masterclass sur cette période
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Téléchargements Ebooks */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BookOpen className="w-5 h-5 text-orange-600" />
                  Téléchargements Ebooks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Répartition par source */}
                  <div>
                    <h3 className="font-medium text-slate-700 mb-4">Répartition par source</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <span className="flex items-center gap-2">
                          <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                          Email (site)
                        </span>
                        <span className="font-semibold">
                          {report.ebooks.bySource.email + report.ebooks.bySource.direct}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <span className="flex items-center gap-2">
                          <span className="w-3 h-3 bg-pink-500 rounded-full"></span>
                          Instagram
                        </span>
                        <span className="font-semibold">{report.ebooks.bySource.instagram}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <span className="flex items-center gap-2">
                          <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                          WhatsApp
                        </span>
                        <span className="font-semibold">{report.ebooks.bySource.whatsapp}</span>
                      </div>
                      {report.ebooks.bySource.other > 0 && (
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <span className="flex items-center gap-2">
                            <span className="w-3 h-3 bg-gray-500 rounded-full"></span>
                            Autres
                          </span>
                          <span className="font-semibold">{report.ebooks.bySource.other}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Barre de progression */}
                  <div>
                    <h3 className="font-medium text-slate-700 mb-4">Visualisation</h3>
                    <div className="space-y-4">
                      {report.ebooks.totalDownloads > 0 ? (
                        <>
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Email (site)</span>
                              <span>
                                {Math.round(((report.ebooks.bySource.email + report.ebooks.bySource.direct) / report.ebooks.totalDownloads) * 100)}%
                              </span>
                            </div>
                            <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full"
                                style={{
                                  width: `${((report.ebooks.bySource.email + report.ebooks.bySource.direct) / report.ebooks.totalDownloads) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Instagram</span>
                              <span>
                                {Math.round((report.ebooks.bySource.instagram / report.ebooks.totalDownloads) * 100)}%
                              </span>
                            </div>
                            <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-pink-500 rounded-full"
                                style={{
                                  width: `${(report.ebooks.bySource.instagram / report.ebooks.totalDownloads) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>WhatsApp</span>
                              <span>
                                {Math.round((report.ebooks.bySource.whatsapp / report.ebooks.totalDownloads) * 100)}%
                              </span>
                            </div>
                            <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-green-500 rounded-full"
                                style={{
                                  width: `${(report.ebooks.bySource.whatsapp / report.ebooks.totalDownloads) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-center py-8 text-slate-500">
                          Aucun téléchargement sur cette période
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <div className="text-center py-12 text-slate-500">
            Sélectionnez une période pour voir le rapport
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
