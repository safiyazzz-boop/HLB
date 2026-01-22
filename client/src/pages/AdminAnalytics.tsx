import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';

export default function AdminAnalytics() {
  const { data: dashboardStats } = trpc.admin.getDashboardStats.useQuery();

  return (
    <AdminLayout currentPage="analytics">
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Total Prospects</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{dashboardStats?.totalProspects || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Inscriptions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{dashboardStats?.totalRegistrations || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Revenus</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">€{(dashboardStats?.totalRevenue || 0).toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
