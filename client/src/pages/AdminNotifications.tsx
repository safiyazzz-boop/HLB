import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, CheckCircle, AlertCircle, Info } from 'lucide-react';

export default function AdminNotifications() {
  // TODO: Récupérer les données via tRPC
  const notifications = [
    {
      id: 1,
      type: 'success',
      title: 'Nouvelle Inscription',
      message: 'Sarah Connor s\'est inscrite à la masterclass "Optimisation Fiscale"',
      date: '2024-10-26 14:30',
      read: false,
    },
    {
      id: 2,
      type: 'success',
      title: 'Paiement Reçu',
      message: 'Paiement de €39 reçu de Michael Chen',
      date: '2024-10-26 10:15',
      read: false,
    },
    {
      id: 3,
      type: 'info',
      title: 'Nouvelle Demande d\'Ebook',
      message: 'Emily Davis a demandé le guide "Fiscalité SASU"',
      date: '2024-10-25 16:45',
      read: true,
    },
    {
      id: 4,
      type: 'warning',
      title: 'Rappel Non Envoyé',
      message: 'Le rappel pour la masterclass du 27/10 n\'a pas pu être envoyé',
      date: '2024-10-25 09:00',
      read: true,
    },
  ];

  const getIcon = (type: string) => {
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

  return (
    <AdminLayout currentPage="notifications">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Notifications</h2>
          <Button variant="outline">Marquer tout comme lu</Button>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 rounded-lg flex items-start justify-between ${getBgColor(
                notification.type
              )}`}
            >
              <div className="flex items-start gap-4 flex-1">
                <div className="mt-1">{getIcon(notification.type)}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">{notification.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{notification.message}</p>
                  <p className="text-xs text-slate-500 mt-2">{notification.date}</p>
                </div>
              </div>
              <button className="p-1 hover:bg-slate-200 rounded">
                <Trash2 size={16} className="text-slate-600" />
              </button>
            </div>
          ))}
        </div>

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Paramètres de Notification</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Nouvelles Inscriptions</p>
                <p className="text-sm text-slate-600">Recevoir une notification à chaque nouvelle inscription</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5" />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Nouveaux Paiements</p>
                <p className="text-sm text-slate-600">Recevoir une notification à chaque paiement reçu</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5" />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Demandes d'Ebook</p>
                <p className="text-sm text-slate-600">Recevoir une notification à chaque demande d\'ebook</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5" />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Alertes Système</p>
                <p className="text-sm text-slate-600">Recevoir les alertes système importantes</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5" />
            </div>

            <Button className="w-full mt-4">Enregistrer les Paramètres</Button>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
