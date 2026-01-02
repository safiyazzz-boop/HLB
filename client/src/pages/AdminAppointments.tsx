import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { useToast } from '@/contexts/ToastContext';
import { Trash2, Plus, CheckCircle, Clock } from 'lucide-react';

export default function AdminAppointments() {
  const [activeTab, setActiveTab] = useState<'reservations' | 'slots'>('reservations');
  const [newSlotDay, setNewSlotDay] = useState('');
  const [newSlotStart, setNewSlotStart] = useState('');
  const [newSlotEnd, setNewSlotEnd] = useState('');
  const { showToast } = useToast();

  // Récupérer les réservations
  const { data: reservations = [], isLoading: loadingReservations, refetch: refetchReservations } = 
    trpc.appointment.getReservations.useQuery();

  // Récupérer les créneaux disponibles
  const { data: availableSlots = [], isLoading: loadingSlots, refetch: refetchSlots } = 
    trpc.appointment.getAvailableSlotsAdmin.useQuery();

  // Mutations
  const updateReservationStatusMutation = trpc.appointment.updateReservationStatus.useMutation();
  const deleteReservationMutation = trpc.appointment.deleteReservation.useMutation();
  const addAvailableSlotMutation = trpc.appointment.addAvailableSlot.useMutation();
  const removeAvailableSlotMutation = trpc.appointment.removeAvailableSlot.useMutation();

  const handleUpdateStatus = async (id: number, newStatus: 'pre-reserved' | 'reserved' | 'cancelled') => {
    try {
      await updateReservationStatusMutation.mutateAsync({ id, status: newStatus });
      showToast('Statut mis à jour', 'success');
      refetchReservations();
    } catch (error) {
      showToast('Erreur lors de la mise à jour', 'error');
    }
  };

  const handleDeleteReservation = async (id: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette réservation ?')) {
      try {
        await deleteReservationMutation.mutateAsync({ id });
        showToast('Réservation supprimée', 'success');
        refetchReservations();
      } catch (error) {
        showToast('Erreur lors de la suppression', 'error');
      }
    }
  };

  const handleAddSlot = async () => {
    if (!newSlotDay || !newSlotStart || !newSlotEnd) {
      showToast('Veuillez remplir tous les champs', 'error');
      return;
    }

    try {
      await addAvailableSlotMutation.mutateAsync({
        dayOfWeek: newSlotDay,
        startTime: newSlotStart,
        endTime: newSlotEnd,
      });
      showToast('Créneau ajouté', 'success');
      setNewSlotDay('');
      setNewSlotStart('');
      setNewSlotEnd('');
      refetchSlots();
    } catch (error) {
      showToast('Erreur lors de l\'ajout du créneau', 'error');
    }
  };

  const handleRemoveSlot = async (id: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce créneau ?')) {
      try {
        await removeAvailableSlotMutation.mutateAsync({ id });
        showToast('Créneau supprimé', 'success');
        refetchSlots();
      } catch (error) {
        showToast('Erreur lors de la suppression', 'error');
      }
    }
  };

  const daysOfWeek = [
    { value: 'monday', label: 'Lundi' },
    { value: 'tuesday', label: 'Mardi' },
    { value: 'wednesday', label: 'Mercredi' },
    { value: 'thursday', label: 'Jeudi' },
    { value: 'friday', label: 'Vendredi' },
    { value: 'saturday', label: 'Samedi' },
    { value: 'sunday', label: 'Dimanche' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Rendez-vous</h1>
          <p className="text-gray-600 mt-2">Gérez les réservations et les créneaux disponibles</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('reservations')}
            className={`px-4 py-2 font-semibold border-b-2 transition ${
              activeTab === 'reservations'
                ? 'border-[#004c85] text-[#004c85]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Réservations ({reservations.length})
          </button>
          <button
            onClick={() => setActiveTab('slots')}
            className={`px-4 py-2 font-semibold border-b-2 transition ${
              activeTab === 'slots'
                ? 'border-[#004c85] text-[#004c85]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Créneaux Disponibles ({availableSlots.length})
          </button>
        </div>

        {/* Réservations Tab */}
        {activeTab === 'reservations' && (
          <div className="space-y-4">
            {loadingReservations ? (
              <p className="text-gray-500">Chargement...</p>
            ) : reservations.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-gray-500">Aucune réservation pour le moment</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {reservations.map((reservation: any) => (
                  <Card key={reservation.id}>
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Nom</p>
                          <p className="font-semibold">{reservation.firstName} {reservation.lastName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Email</p>
                          <p className="font-semibold">{reservation.email}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Téléphone</p>
                          <p className="font-semibold">{reservation.phone}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Date & Heure</p>
                          <p className="font-semibold">{reservation.reservedDate} à {reservation.reservedTime}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-sm text-gray-600">Sujet</p>
                          <p className="font-semibold">{reservation.subject}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                        <div className="flex items-center gap-2">
                          {reservation.status === 'pre-reserved' && (
                            <Clock className="w-4 h-4 text-yellow-600" />
                          )}
                          {reservation.status === 'reserved' && (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          )}
                          <span className={`text-sm font-semibold ${
                            reservation.status === 'pre-reserved' ? 'text-yellow-600' :
                            reservation.status === 'reserved' ? 'text-green-600' :
                            'text-red-600'
                          }`}>
                            {reservation.status === 'pre-reserved' ? 'Pré-réservé' :
                             reservation.status === 'reserved' ? 'Réservé' :
                             'Annulé'}
                          </span>
                        </div>

                        <div className="flex gap-2">
                          {reservation.status === 'pre-reserved' && (
                            <Button
                              size="sm"
                              onClick={() => handleUpdateStatus(reservation.id, 'reserved')}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Marquer comme payé
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteReservation(reservation.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Créneaux Tab */}
        {activeTab === 'slots' && (
          <div className="space-y-6">
            {/* Ajouter un créneau */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Ajouter un créneau disponible
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Jour de la semaine
                    </label>
                    <select
                      value={newSlotDay}
                      onChange={(e) => setNewSlotDay(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="">Sélectionner un jour</option>
                      {daysOfWeek.map((day) => (
                        <option key={day.value} value={day.value}>
                          {day.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Heure de début
                    </label>
                    <Input
                      type="time"
                      value={newSlotStart}
                      onChange={(e) => setNewSlotStart(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Heure de fin
                    </label>
                    <Input
                      type="time"
                      value={newSlotEnd}
                      onChange={(e) => setNewSlotEnd(e.target.value)}
                    />
                  </div>
                </div>
                <Button
                  onClick={handleAddSlot}
                  className="w-full bg-[#004c85] hover:bg-[#003a63]"
                  disabled={addAvailableSlotMutation.isPending}
                >
                  Ajouter le créneau
                </Button>
              </CardContent>
            </Card>

            {/* Liste des créneaux */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Créneaux actuels</h3>
              {loadingSlots ? (
                <p className="text-gray-500">Chargement...</p>
              ) : availableSlots.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-center text-gray-500">Aucun créneau configuré</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-2">
                  {availableSlots.map((slot: any) => (
                    <Card key={slot.id}>
                      <CardContent className="pt-6 flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{slot.dayOfWeek}</p>
                          <p className="text-sm text-gray-600">{slot.startTime} - {slot.endTime}</p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRemoveSlot(slot.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
