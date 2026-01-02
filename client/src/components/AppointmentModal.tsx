import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { trpc } from '@/lib/trpc';
import { useToast } from '@/contexts/ToastContext';

interface AppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AppointmentModal({ open, onOpenChange }: AppointmentModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: '',
  });
  const [selectedSlot, setSelectedSlot] = useState<{ date: string; time: string } | null>(null);
  const [availableSlots, setAvailableSlots] = useState<Array<{ date: string; time: string }>>([]);
  const { showToast } = useToast();

  const getAvailableSlotsMutation = trpc.appointment.getAvailableSlots.useMutation();
  const createReservationMutation = trpc.appointment.createReservation.useMutation();

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleContinueToSlots = async () => {
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      showToast('Veuillez remplir tous les champs', 'error');
      return;
    }

    try {
      const slots = await getAvailableSlotsMutation.mutateAsync({});
      setAvailableSlots(slots);
      setStep(2);
    } catch (error) {
      showToast('Erreur lors de la récupération des créneaux', 'error');
    }
  };

  const handleSelectSlot = (slot: { date: string; time: string }) => {
    setSelectedSlot(slot);
  };

  const handleContinueToConfirmation = () => {
    if (!selectedSlot) {
      showToast('Veuillez sélectionner un créneau', 'error');
      return;
    }
    setStep(3);
  };

  const handleConfirmReservation = async () => {
    if (!selectedSlot) return;

    try {
      await createReservationMutation.mutateAsync({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        reservedDate: selectedSlot.date,
        reservedTime: selectedSlot.time,
      });

      showToast('Rendez-vous pré-réservé avec succès', 'success');
      onOpenChange(false);
      // Reset state
      setStep(1);
      setFormData({ firstName: '', lastName: '', email: '', phone: '', subject: '' });
      setSelectedSlot(null);
      setAvailableSlots([]);
    } catch (error) {
      showToast('Erreur lors de la création de la réservation', 'error');
    }
  };

  const handleCancel = () => {
    if (step === 1) {
      onOpenChange(false);
    } else {
      setStep((prev) => (prev === 1 ? 1 : (prev - 1) as 1 | 2 | 3));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!p-0 !border-0 max-w-md overflow-hidden rounded-xl bg-[#004c85]">
        <div className="flex flex-col">
          {/* Header */}
          <DialogHeader className="px-6 py-4 bg-[#004c85] rounded-t-xl">
            <DialogTitle className="text-white">
              {step === 1 && 'Prendre un rendez-vous'}
              {step === 2 && 'Sélectionner un créneau'}
              {step === 3 && 'Confirmation'}
            </DialogTitle>
          </DialogHeader>

          {/* Content */}
          <div className="bg-white p-6 flex flex-col gap-4">
            {/* Step 1: Form */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Prénom
                  </label>
                  <Input
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleFormChange}
                    placeholder="Votre prénom"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Nom
                  </label>
                  <Input
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleFormChange}
                    placeholder="Votre nom"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Email
                  </label>
                  <Input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="votre@email.com"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Téléphone
                  </label>
                  <Input
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="+33 7 XX XX XX XX"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Sujet
                  </label>
                  <Textarea
                    name="subject"
                    value={formData.subject}
                    onChange={handleFormChange}
                    placeholder="Décrivez brièvement votre situation"
                    className="w-full"
                    rows={3}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Slot Selection */}
            {step === 2 && (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                <p className="text-sm text-gray-600 mb-4">
                  Sélectionnez un créneau disponible :
                </p>
                {availableSlots.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Aucun créneau disponible</p>
                ) : (
                  availableSlots.map((slot, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectSlot(slot)}
                      className={`w-full p-4 border-2 rounded-lg text-left transition ${
                        selectedSlot?.date === slot.date && selectedSlot?.time === slot.time
                          ? 'border-[#004c85] bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="font-semibold text-gray-900">{slot.date}</div>
                      <div className="text-sm text-gray-600">{slot.time}</div>
                    </button>
                  ))
                )}
              </div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
                  <p className="text-sm text-green-800 font-semibold mb-2">✓ Rendez-vous pré-réservé</p>
                  <p className="text-sm text-green-700">
                    Je vais personnellement vous envoyer le lien de paiement sécurisé dans les prochaines heures.
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded space-y-2">
                  <div className="text-sm">
                    <span className="font-semibold text-gray-900">Nom :</span>
                    <span className="text-gray-700 ml-2">
                      {formData.firstName} {formData.lastName}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="font-semibold text-gray-900">Email :</span>
                    <span className="text-gray-700 ml-2">{formData.email}</span>
                  </div>
                  <div className="text-sm">
                    <span className="font-semibold text-gray-900">Créneau :</span>
                    <span className="text-gray-700 ml-2">
                      {selectedSlot?.date} à {selectedSlot?.time}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={handleCancel}
                className="flex-1"
              >
                {step === 1 ? 'Fermer' : 'Retour'}
              </Button>
              {step === 1 && (
                <Button
                  onClick={handleContinueToSlots}
                  className="flex-1 bg-[#004c85] hover:bg-[#003a63]"
                  disabled={getAvailableSlotsMutation.isPending}
                >
                  Continuer
                </Button>
              )}
              {step === 2 && (
                <Button
                  onClick={handleContinueToConfirmation}
                  className="flex-1 bg-[#004c85] hover:bg-[#003a63]"
                  disabled={!selectedSlot}
                >
                  Continuer
                </Button>
              )}
              {step === 3 && (
                <Button
                  onClick={handleConfirmReservation}
                  className="flex-1 bg-[#379a00] hover:bg-[#2a7300]"
                  disabled={createReservationMutation.isPending}
                >
                  Retourner au site
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
