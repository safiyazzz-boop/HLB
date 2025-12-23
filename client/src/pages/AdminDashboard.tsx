import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Users, CreditCard, Calendar, BookOpen, TrendingUp, Clock } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [isLoading, setIsLoading] = useState(true);

  // Redirect if not admin
  useEffect(() => {
    if (user && user.role !== "admin") {
      navigate("/");
    }
  }, [user, navigate]);

  if (!user || user.role !== "admin") {
    return null;
  }

  // Mock data for demonstration
  const stats = {
    totalRevenue: 24500,
    totalParticipants: 156,
    totalAppointments: 42,
    totalEbookDownloads: 287,
  };

  const revenueData = [
    { month: "Jan", masterclass: 2400, appointments: 1400 },
    { month: "Feb", masterclass: 3210, appointments: 1398 },
    { month: "Mar", masterclass: 2290, appointments: 9800 },
    { month: "Apr", masterclass: 2000, appointments: 9808 },
    { month: "May", masterclass: 2181, appointments: 7800 },
    { month: "Jun", masterclass: 2500, appointments: 3800 },
  ];

  const participantData = [
    { name: "Masterclass", value: 156, color: "#FF9500" },
    { name: "Appointments", value: 42, color: "#0087B2" },
    { name: "Ebook Downloads", value: 287, color: "#00C4EA" },
  ];

  const conversionData = [
    { week: "Week 1", visitors: 400, conversions: 24 },
    { week: "Week 2", visitors: 520, conversions: 31 },
    { week: "Week 3", visitors: 480, conversions: 29 },
    { week: "Week 4", visitors: 610, conversions: 37 },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0087B2] to-[#004c85] text-white py-8 px-4">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-blue-100 mt-2">Bienvenue, {user?.name}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenu Total</CardTitle>
              <CreditCard className="h-4 w-4 text-[#0087B2]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRevenue.toLocaleString()}€</div>
              <p className="text-xs text-muted-foreground">+12% par rapport au mois dernier</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Participants Masterclass</CardTitle>
              <Users className="h-4 w-4 text-[#FF9500]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalParticipants}</div>
              <p className="text-xs text-muted-foreground">+8% par rapport au mois dernier</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rendez-vous Réservés</CardTitle>
              <Calendar className="h-4 w-4 text-[#00C4EA]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalAppointments}</div>
              <p className="text-xs text-muted-foreground">+5% par rapport au mois dernier</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Téléchargements Ebook</CardTitle>
              <BookOpen className="h-4 w-4 text-[#004c85]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalEbookDownloads}</div>
              <p className="text-xs text-muted-foreground">+15% par rapport au mois dernier</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Tabs defaultValue="revenue" className="space-y-4">
          <TabsList>
            <TabsTrigger value="revenue">Revenu</TabsTrigger>
            <TabsTrigger value="participants">Participants</TabsTrigger>
            <TabsTrigger value="conversion">Conversion</TabsTrigger>
          </TabsList>

          <TabsContent value="revenue">
            <Card>
              <CardHeader>
                <CardTitle>Revenu par Mois</CardTitle>
                <CardDescription>Comparaison des revenus masterclass vs rendez-vous</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="masterclass" stackId="a" fill="#FF9500" name="Masterclass" />
                    <Bar dataKey="appointments" stackId="a" fill="#0087B2" name="Rendez-vous" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="participants">
            <Card>
              <CardHeader>
                <CardTitle>Distribution des Participants</CardTitle>
                <CardDescription>Répartition par type de service</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={participantData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {participantData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="conversion">
            <Card>
              <CardHeader>
                <CardTitle>Taux de Conversion</CardTitle>
                <CardDescription>Visiteurs vs Conversions par semaine</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={conversionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="visitors" stroke="#0087B2" name="Visiteurs" />
                    <Line type="monotone" dataKey="conversions" stroke="#FF9500" name="Conversions" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Management Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          {/* Recent Payments */}
          <Card>
            <CardHeader>
              <CardTitle>Paiements Récents</CardTitle>
              <CardDescription>Les 5 derniers paiements reçus</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "Jean Dupont", amount: 4900, type: "Masterclass", date: "18 Dec" },
                  { name: "Marie Martin", amount: 2900, type: "Rendez-vous", date: "17 Dec" },
                  { name: "Pierre Bernard", amount: 4900, type: "Masterclass", date: "16 Dec" },
                  { name: "Sophie Leclerc", amount: 2900, type: "Rendez-vous", date: "15 Dec" },
                  { name: "Luc Rousseau", amount: 4900, type: "Masterclass", date: "14 Dec" },
                ].map((payment, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="font-medium">{payment.name}</p>
                      <p className="text-sm text-muted-foreground">{payment.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{payment.amount}€</p>
                      <p className="text-sm text-muted-foreground">{payment.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Events */}
          <Card>
            <CardHeader>
              <CardTitle>Événements à Venir</CardTitle>
              <CardDescription>Masterclass et rendez-vous programmés</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { title: "Masterclass: Statuts Juridiques", date: "20 Dec 14:00", participants: 12 },
                  { title: "Rendez-vous: Financement", date: "21 Dec 10:00", participants: 1 },
                  { title: "Masterclass: Subventions", date: "22 Dec 16:00", participants: 8 },
                  { title: "Rendez-vous: Fiscalité", date: "23 Dec 11:00", participants: 1 },
                  { title: "Masterclass: Fonds d'Investissement", date: "24 Dec 15:00", participants: 15 },
                ].map((event, idx) => (
                  <div key={idx} className="flex items-start gap-3 py-2 border-b last:border-0">
                    <Clock className="h-4 w-4 text-[#0087B2] mt-1 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium">{event.title}</p>
                      <p className="text-sm text-muted-foreground">{event.date}</p>
                      <p className="text-xs text-muted-foreground">{event.participants} participant(s)</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4">
          <Button className="bg-[#0087B2] hover:bg-[#006b8f]">
            Créer une Masterclass
          </Button>
          <Button variant="outline">
            Exporter les Données
          </Button>
          <Button variant="outline">
            Voir les Rappels Programmés
          </Button>
        </div>
      </div>
    </div>
  );
}
