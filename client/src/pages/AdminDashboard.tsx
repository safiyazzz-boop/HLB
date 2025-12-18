import { useState, useEffect } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, LogOut, TrendingUp, Users, BookOpen, Calendar, DollarSign, Eye, Star } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

interface MetricsData {
  ebookDownloads: number;
  ebookOpens: number;
  masterclassRegistrations: number;
  masterclassRevenue: number;
  appointmentsBooked: number;
  appointmentsCompleted: number;
  newsletterSubscriptions: number;
  conversionRate: number;
  avgTimeOnSite: number;
}

interface ChartData {
  month: string;
  downloads: number;
  opens: number;
  registrations: number;
  revenue: number;
  appointments: number;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const [metrics] = useState<MetricsData>({
    ebookDownloads: 1247,
    ebookOpens: 892,
    masterclassRegistrations: 156,
    masterclassRevenue: 7644,
    appointmentsBooked: 89,
    appointmentsCompleted: 72,
    newsletterSubscriptions: 2341,
    conversionRate: 7.2,
    avgTimeOnSite: 3.5,
  });

  const [chartData] = useState<ChartData[]>([
    { month: "Jan", downloads: 800, opens: 600, registrations: 80, revenue: 3920, appointments: 45 },
    { month: "Feb", downloads: 950, opens: 720, registrations: 95, revenue: 4655, appointments: 52 },
    { month: "Mar", downloads: 1100, opens: 850, registrations: 110, revenue: 5390, appointments: 61 },
    { month: "Apr", downloads: 1247, opens: 892, registrations: 156, revenue: 7644, appointments: 89 },
  ]);

  const conversionData = [
    { name: "Conversions", value: 7.2 },
    { name: "Non-conversions", value: 92.8 },
  ];

  const COLORS = ["#00c4ea", "#004c85"];

  const handleLogout = () => {
    localStorage.removeItem("adminAuth");
    localStorage.removeItem("adminLoginTime");
    setLocation("/");
  };

  const handleDownloadReport = () => {
    alert("Rapport PDF genere et telecharge");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="container flex items-center justify-between py-4 px-4 md:px-0">
          <div className="flex items-center gap-3">
            <img src="/logoHighLeveleBusiness-long.png" alt="High Level Business" className="h-12 w-auto" />
            <h1 className="text-xl font-bold text-[#004c85]">Dashboard Admin</h1>
          </div>
          <Button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Deconnexion
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container py-8 px-4 md:px-0">
        {/* Top Section - Download Report */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <h2 className="text-3xl font-bold text-[#004c85]">Tableau de Bord</h2>
          <Button
            onClick={handleDownloadReport}
            className="bg-[#379a00] hover:bg-[#5ac900] text-white flex items-center gap-2 w-full md:w-auto"
          >
            <Download className="w-4 h-4" />
            Telecharger Rapport PDF
          </Button>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#00c4ea]" />
                Telechargements Ebook
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#004c85]">{metrics.ebookDownloads}</div>
              <p className="text-xs text-gray-500 mt-2">+12% vs mois dernier</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#fc8200]" />
                Ouvertures Ebook
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#004c85]">{metrics.ebookOpens}</div>
              <p className="text-xs text-gray-500 mt-2">Taux: {((metrics.ebookOpens / metrics.ebookDownloads) * 100).toFixed(1)}%</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#379a00]" />
                Inscriptions Masterclass
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#004c85]">{metrics.masterclassRegistrations}</div>
              <p className="text-xs text-gray-500 mt-2">+8% vs mois dernier</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#00c4ea]" />
                Revenu Masterclass
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#004c85]">{metrics.masterclassRevenue}EUR</div>
              <p className="text-xs text-gray-500 mt-2">+15% vs mois dernier</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#fc8200]" />
                Rendez-vous Reserves
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#004c85]">{metrics.appointmentsBooked}</div>
              <p className="text-xs text-gray-500 mt-2">Completes: {metrics.appointmentsCompleted}</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#379a00]" />
                Abonnes Newsletter
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#004c85]">{metrics.newsletterSubscriptions}</div>
              <p className="text-xs text-gray-500 mt-2">+5% vs mois dernier</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#00c4ea]" />
                Taux de Conversion
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#004c85]">{metrics.conversionRate}%</div>
              <p className="text-xs text-gray-500 mt-2">Ebook to Masterclass</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#fc8200]" />
                Temps Moyen sur Site
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#004c85]">{metrics.avgTimeOnSite} min</div>
              <p className="text-xs text-gray-500 mt-2">+0.3 min vs mois dernier</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Tendances (3 et 6 derniers mois)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="downloads" stroke="#00c4ea" name="Telechargements" />
                  <Line type="monotone" dataKey="opens" stroke="#fc8200" name="Ouvertures" />
                  <Line type="monotone" dataKey="registrations" stroke="#379a00" name="Inscriptions" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Revenu Mensuel (Masterclass)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="revenue" fill="#00c4ea" name="Revenu (EUR)" />
                  <Bar dataKey="appointments" fill="#379a00" name="Rendez-vous" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Taux de Conversion Ebook to Masterclass</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={conversionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {COLORS.map((color, index) => (
                      <Cell key={`cell-${index}`} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Rendez-vous : Reserves vs Completes</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="appointments" fill="#004c85" name="Reserves" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Summary Section */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Resume du Mois</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-[#004c85] mb-3">Statistiques Ebook</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>Telechargements: <span className="font-semibold">{metrics.ebookDownloads}</span></li>
                  <li>Taux d'ouverture: <span className="font-semibold">{((metrics.ebookOpens / metrics.ebookDownloads) * 100).toFixed(1)}%</span></li>
                  <li>Conversion vers Masterclass: <span className="font-semibold">{metrics.conversionRate}%</span></li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-[#004c85] mb-3">Statistiques Masterclass</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>Inscriptions: <span className="font-semibold">{metrics.masterclassRegistrations}</span></li>
                  <li>Revenu genere: <span className="font-semibold">{metrics.masterclassRevenue}EUR</span></li>
                  <li>Prix moyen par inscription: <span className="font-semibold">{(metrics.masterclassRevenue / metrics.masterclassRegistrations).toFixed(2)}EUR</span></li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-[#004c85] mb-3">Statistiques Rendez-vous</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>Reserves: <span className="font-semibold">{metrics.appointmentsBooked}</span></li>
                  <li>Completes: <span className="font-semibold">{metrics.appointmentsCompleted}</span></li>
                  <li>Taux de completion: <span className="font-semibold">{((metrics.appointmentsCompleted / metrics.appointmentsBooked) * 100).toFixed(1)}%</span></li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-[#004c85] mb-3">Statistiques Engagement</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>Abonnes Newsletter: <span className="font-semibold">{metrics.newsletterSubscriptions}</span></li>
                  <li>Temps moyen sur site: <span className="font-semibold">{metrics.avgTimeOnSite} min</span></li>
                  <li>Taux de conversion global: <span className="font-semibold">{metrics.conversionRate}%</span></li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
