import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import { Trash2, CheckCircle, AlertCircle, Info, Mail, DollarSign, BookOpen, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminNotifications() {
  const [filter, setFilter] = useState<string>('all');

  const { data: notifications = [], isLoading } = trpc.admin.getNotifications.useQuery();

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : notifications.filter((n: any) => n.type === filter);

  const getIcon = (type: string, title: string) => {
    if (title.includes('Paiement')) return <DollarSign className="text-green-600" size={20} />;
    if (title.includes('Masterclass')) return <CheckCircle className="text-green-600" size={20} />;
    if (title.includes('Ebook')) return <BookOpen className="text-blue-600" size={20} />;
    if (title.includes('Contact')) return <MessageSquare className="text-purple-600" size={20} />;
    
    switch (type) {
      case 'success':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'warning':
        return <AlertCircle className="text-orange-600" size={20} />;
      case 'info':
        return <Info className="text-blue-600" size={20} />;
      default:
        return <Info className="text-slate-600" size={20} />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-l-4 border-green-600';
      case 'warning':
        return 'bg-orange-50 border-l-4 border-orange-600';
      case 'info':
        return 'bg-blue-50 border-l-4 border-blue-600';
      default:
        return 'bg-slate-50 border-l-4 border-slate-600';
    }
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return '-';
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (hours < 1) return 'Il y a moins d\'une heure';
    if (hours < 24) return `Il y a ${hours}h`;
    if (days < 7) return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
    
    return d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Stats
  const successCount = notifications.filter((n: any) => n.type === 'success').length;
  const infoCount = notifications.filter((n: any) => n.type === 'info').length;

  return (
    <AdminLayout currentPage="notifications">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600">Total notifications</p>
              <p className="text-2xl font-bold">{notifications.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600">Paiements / Inscriptions</p>
              <p className="text-2xl font-bold text-green-600">{successCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600">Demandes / Messages</p>
              <p className="text-2xl font-bold text-blue-600">{infoCount}</p>
            </CardContent>
          </Card>
        </div>

        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex gap-3">
            <select
              className="p-2 border rounded-lg"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">Toutes les notifications</option>
              <option value="success">Paiements / Inscriptions</option>
              <option value="info">Demandes / Messages</option>
              <option value="warning">Alertes</option>
            </select>
          </div>
        </div>

        {/* Notifications List */}
        {isLoading ? (
          <div className="text-center py-8 text-slate-500">Chargement...</div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-8 text-slate-500">Aucune notification</div>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notification: any) => (
              <div
                key={notification.id}
                className={`p-4 rounded-lg flex items-start justify-between ${getBgColor(
                  notification.type
                )}`}
              >
                <div className="flex items-start gap-4 flex-1">
                  <div className="mt-1">{getIcon(notification.type, notification.title)}</div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900">{notification.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{notification.message}</p>
                    {notification.email && (
                      <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                        <Mail size={14} />
                        {notification.email}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 mt-2">{formatDate(notification.date)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Paramètres de Notification</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600">
              Les notifications sont générées automatiquement à partir de l'activité du site.
            </p>
            
            <div className="space-y-3 pt-4 border-t">
              <h4 className="font-medium">Types de notifications actives :</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                  <CheckCircle size={18} className="text-green-600" />
                  <span>Nouvelles inscriptions masterclass</span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                  <DollarSign size={18} className="text-green-600" />
                  <span>Paiements reçus</span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                  <BookOpen size={18} className="text-blue-600" />
                  <span>Demandes d'ebook</span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-purple-50 rounded-lg">
                  <MessageSquare size={18} className="text-purple-600" />
                  <span>Messages de contact</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
