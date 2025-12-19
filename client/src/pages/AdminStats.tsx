import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function AdminStats() {
  const ebooksQuery = trpc.ebook.list.useQuery();
  const downloadsQuery = trpc.ebook.getAllDownloads.useQuery();

  // Calculer les statistiques par ebook
  const ebookStats = ebooksQuery.data?.map((ebook: any) => {
    const downloads = downloadsQuery.data?.filter((d: any) => d.ebookId === ebook.id) || [];
    return {
      id: ebook.id,
      title: ebook.title,
      downloads: downloads.length,
      downloadCount: ebook.downloadCount || 0,
    };
  }) || [];

  // Données pour le graphique en barres
  const chartData = ebookStats.map((stat: any) => ({
    name: stat.title.substring(0, 20),
    downloads: stat.downloads,
  }));

  // Calculer les totaux
  const totalDownloads = ebookStats.reduce((sum: number, stat: any) => sum + stat.downloads, 0);
  const totalEbooks = ebooksQuery.data?.length || 0;
  const uniqueEmails = new Set(downloadsQuery.data?.map((d: any) => d.email) || []).size;

  // Données pour le graphique en camembert
  const pieData = ebookStats.map((stat: any) => ({
    name: stat.title.substring(0, 15),
    value: stat.downloads,
  }));

  const COLORS = ["#0087B2", "#004c85", "#00c4ea", "#379a00", "#ff6b6b", "#ffd93d"];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-[#0087B2] to-[#004c85] text-white py-8 px-4">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold">Statistiques des Ebooks</h1>
          <p className="text-blue-100 mt-2">Visualisez les téléchargements et l'engagement</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Cartes de résumé */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Total Téléchargements</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#0087B2]">{totalDownloads}</p>
              <p className="text-xs text-gray-500 mt-1">Tous les ebooks</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Ebooks Actifs</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#004c85]">{totalEbooks}</p>
              <p className="text-xs text-gray-500 mt-1">En ligne</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Emails Collectés</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#379a00]">{uniqueEmails}</p>
              <p className="text-xs text-gray-500 mt-1">Visiteurs uniques</p>
            </CardContent>
          </Card>
        </div>

        {/* Graphiques */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Graphique en barres */}
          <Card>
            <CardHeader>
              <CardTitle>Téléchargements par Ebook</CardTitle>
              <CardDescription>Nombre de téléchargements pour chaque ebook</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="downloads" fill="#0087B2" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500 text-center py-8">Aucune donnée disponible</p>
              )}
            </CardContent>
          </Card>

          {/* Graphique en camembert */}
          <Card>
            <CardHeader>
              <CardTitle>Distribution des Téléchargements</CardTitle>
              <CardDescription>Répartition par ebook</CardDescription>
            </CardHeader>
            <CardContent>
              {pieData.length > 0 && totalDownloads > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500 text-center py-8">Aucune donnée disponible</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Tableau détaillé */}
        <Card>
          <CardHeader>
            <CardTitle>Détail par Ebook</CardTitle>
            <CardDescription>Vue d'ensemble complète des téléchargements</CardDescription>
          </CardHeader>
          <CardContent>
            {ebookStats.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-4 font-semibold">Ebook</th>
                      <th className="text-center py-2 px-4 font-semibold">Téléchargements</th>
                      <th className="text-center py-2 px-4 font-semibold">% du Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ebookStats.map((stat: any) => (
                      <tr key={stat.id} className="border-b hover:bg-gray-50">
                        <td className="py-2 px-4">{stat.title}</td>
                        <td className="text-center py-2 px-4">
                          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">
                            {stat.downloads}
                          </span>
                        </td>
                        <td className="text-center py-2 px-4">
                          {totalDownloads > 0 ? ((stat.downloads / totalDownloads) * 100).toFixed(1) : 0}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Aucun ebook disponible</p>
            )}
          </CardContent>
        </Card>

        {/* Liste des téléchargements récents */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Téléchargements Récents</CardTitle>
            <CardDescription>Les 20 derniers téléchargements</CardDescription>
          </CardHeader>
          <CardContent>
            {downloadsQuery.data && downloadsQuery.data.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {downloadsQuery.data
                  ?.slice()
                  .reverse()
                  .slice(0, 20)
                  .map((download: any, index: number) => {
                    const ebook = ebooksQuery.data?.find((e: any) => e.id === download.ebookId);
                    return (
                      <div key={index} className="p-3 border rounded-lg text-sm flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-900">{download.email}</p>
                          <p className="text-xs text-gray-500">{ebook?.title || "Ebook inconnu"}</p>
                        </div>
                        <p className="text-xs text-gray-400">
                          {new Date(download.downloadedAt).toLocaleDateString("fr-FR")}
                        </p>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Aucun téléchargement enregistré</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
