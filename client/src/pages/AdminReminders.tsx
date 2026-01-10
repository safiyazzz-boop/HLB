import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Clock, Plus, Trash2, CheckCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function AdminReminders() {
  // TODO: Récupérer les données via tRPC
  const reminders = [
    {
      id: 1,
      type: 'Masterclass Reminder',
      recipient: 'sarah@example.com',
      scheduledAt: '2024-10-27 10:00',
      sentAt: '2024-10-27 10:05',
      status: 'sent',
    },
    {
      id: 2,
      type: 'Appointment Reminder',
      recipient: 'michael@example.com',
      scheduledAt: '2024-10-28 14:00',
      sentAt: null,
      status: 'pending',
    },
    {
      id: 3,
      type: 'Ebook Follow-up',
      recipient: 'emily@example.com',
      scheduledAt: '2024-10-29 09:00',
      sentAt: null,
      status: 'pending',
    },
  ];

  return (
    <AdminLayout currentPage="reminders">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Gestion des Rappels</h2>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus size={18} className="mr-2" />
                Créer un Rappel
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Créer un Nouveau Rappel</DialogTitle>
                <DialogDescription>
                  Configurez les détails du rappel
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Type de Rappel</label>
                  <select className="w-full p-2 border rounded-lg">
                    <option>Masterclass Reminder</option>
                    <option>Appointment Reminder</option>
                    <option>Ebook Follow-up</option>
                    <option>Payment Reminder</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Email du Destinataire</label>
                  <Input type="email" placeholder="email@example.com" />
                </div>
                <div>
                  <label className="text-sm font-medium">Date et Heure Programmées</label>
                  <Input type="datetime-local" />
                </div>
                <div>
                  <label className="text-sm font-medium">Message</label>
                  <textarea
                    className="w-full p-2 border rounded-lg"
                    rows={4}
                    placeholder="Message du rappel"
                  />
                </div>
                <Button className="w-full">Créer le Rappel</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Reminders Table */}
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-slate-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold">Type</th>
                    <th className="text-left py-3 px-4 font-semibold">Destinataire</th>
                    <th className="text-left py-3 px-4 font-semibold">Programmé</th>
                    <th className="text-left py-3 px-4 font-semibold">Envoyé</th>
                    <th className="text-left py-3 px-4 font-semibold">Statut</th>
                    <th className="text-left py-3 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reminders.map((reminder) => (
                    <tr key={reminder.id} className="border-b hover:bg-slate-50">
                      <td className="py-3 px-4 font-medium">{reminder.type}</td>
                      <td className="py-3 px-4">{reminder.recipient}</td>
                      <td className="py-3 px-4">{reminder.scheduledAt}</td>
                      <td className="py-3 px-4">{reminder.sentAt || '-'}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit ${
                            reminder.status === 'sent'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {reminder.status === 'sent' ? (
                            <>
                              <CheckCircle size={14} />
                              Envoyé
                            </>
                          ) : (
                            <>
                              <Clock size={14} />
                              En Attente
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button className="p-1 hover:bg-slate-200 rounded">
                          <Trash2 size={16} className="text-red-600" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
