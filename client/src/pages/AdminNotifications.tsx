import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminNotifications() {
  return (
    <AdminLayout currentPage="notifications">
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-500">Aucune notification pour le moment</p>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
