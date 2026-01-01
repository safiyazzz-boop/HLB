import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { loadStripe, Stripe as StripeType } from '@stripe/stripe-js';

interface AppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface AppointmentFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subject: string;
}

interface AvailableSlot {
  id: string;
  startTime: string;
  endTime: string;
  date: string;
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  open,
  onOpenChange,
}) => {
  const [formData, setFormData] = useState<AppointmentFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: '',
  });
  const [step, setStep] = useState<'form' | 'calendar' | 'payment' | 'success'>('form');
  const [isLoading, setIsLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const sendEmailMutation = trpc.appointment.sendPreReservationEmail.useMutation();
  const createCheckoutMutation = trpc.appointment.createCheckout.useMutation();

  const APPOINTMENT_PRICE_HT = 99; // 99€ HT
  const VAT_RATE = 0.085; // 8.5%
  const APPOINTMENT_PRICE_TTC = Math.round(APPOINTMENT_PRICE_HT * (1 + VAT_RATE) * 100); // en centimes

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.firstName && formData.lastName && formData.email && formData.phone) {
      setStep('calendar');
    }
  };

  // Récupérer les créneaux disponibles
  const { data: slots = [] } = trpc.appointment.getAvailableSlots.useQuery(undefined, {
    enabled: step === 'calendar' && open,
  });

  useEffect(() => {
    if (step === 'calendar') {
      setAvailableSlots(slots || []);
    }
  }, [slots, step]);

  const handleSlotSelected = async (slot: AvailableSlot) => {
    try {
      setIsLoading(true);
      setSelectedSlot(slot);
      setStep('payment');
    } catch (error) {
      console.error('Erreur lors de la sélection du créneau:', error);
      alert('Erreur lors de la sélection du créneau. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePayment = async () => {
    try {
      setIsLoading(true);

      // Créer la session Stripe
      const { sessionId } = await createCheckoutMutation.mutateAsync({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        slotDateTime: selectedSlot?.startTime || '',
        amount: APPOINTMENT_PRICE_TTC,
      });

      // Rediriger vers Stripe
      const stripeKey = process.env.VITE_STRIPE_PUBLISHABLE_KEY;
      if (!stripeKey) {
        throw new Error('Stripe key not configured');
      }
      const stripe = await loadStripe(stripeKey);
      if (stripe && sessionId) {
        const result = await stripe.redirectToCheckout({ sessionId });
        if (result?.error) {
          throw new Error(result.error.message);
        }
      }
    } catch (error) {
      console.error('Erreur lors du paiement:', error);
      alert('Erreur lors de la création de la session de paiement. Veuillez réessayer.');
      setIsLoading(false);
    }
  };

  const handleCancelPayment = () => {
    setStep('calendar');
    setSelectedSlot(null);
  };

  const handleClose = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      subject: '',
    });
    setStep('form');
    setSelectedSlot(null);
    onOpenChange(false);
  };

  const handleBackToForm = () => {
    setStep('form');
    setSelectedSlot(null);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-[550px] max-h-[90vh] overflow-hidden flex flex-col shadow-lg">
        {/* Header bleu */}
        <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] text-white px-10 py-7 rounded-t-lg flex items-center justify-between relative flex-shrink-0">
          <h2 className="text-2xl font-bold -tracking-[0.5px] leading-tight pr-12">
            Prendre un rendez-vous
          </h2>
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center hover:opacity-80 transition-opacity"
            aria-label="Fermer"
          >
            <X size={28} />
          </button>
        </div>

        {/* Contenu */}
        <div className="flex-1 overflow-y-auto p-8">
          {step === 'form' && (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <p className="text-gray-700 mb-6">
                Remplissez vos informations pour accéder au calendrier de réservation.
              </p>

              {/* Grille 2 colonnes */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Prénom *</label>
                  <Input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="Votre prénom"
                    className="rounded-md"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nom *</label>
                  <Input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Votre nom"
                    className="rounded-md"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="votre@email.com"
                  className="rounded-md"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Téléphone *</label>
                <Input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+33 7 XX XX XX XX"
                  className="rounded-md"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Sujet</label>
                <textarea
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Votre sujet ou message"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0087b2] resize-none"
                  rows={4}
                />
              </div>

              <div className="flex gap-3 pt-6">
                <Button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-md"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-[#0087b2] hover:bg-[#006a8a] text-white font-semibold py-2 rounded-md"
                >
                  Continuer
                </Button>
              </div>
            </form>
          )}

          {step === 'calendar' && (
            <div className="space-y-4">
              <p className="text-gray-700 mb-4">
                Sélectionnez un créneau disponible :
              </p>

              {isLoading ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">Chargement des créneaux disponibles...</p>
                </div>
              ) : availableSlots.length > 0 ? (
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.id}
                      onClick={() => handleSlotSelected(slot)}
                      disabled={isLoading}
                      className="w-full p-4 border border-gray-300 rounded-md hover:bg-[#f0f9ff] hover:border-[#0087b2] transition-colors text-left disabled:opacity-50"
                    >
                      <div className="font-semibold text-gray-900">{slot.date}</div>
                      <div className="text-sm text-gray-600">
                        {new Date(slot.startTime).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        -{' '}
                        {new Date(slot.endTime).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600">Aucun créneau disponible pour le moment.</p>
                </div>
              )}

              <div className="flex gap-3 pt-6">
                <Button
                  onClick={handleBackToForm}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-md"
                >
                  Retour
                </Button>
              </div>
            </div>
          )}

          {step === 'payment' && selectedSlot && (
            <div className="text-center py-8 space-y-6">
              <div>
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Paiement du rendez-vous</h3>
                <p className="text-gray-600 mb-4">
                  {selectedSlot.date} à {new Date(selectedSlot.startTime).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                <p className="text-sm text-gray-700 mb-2">
                  <strong>Prochaines étapes :</strong>
                </p>
                <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
                  <li>Veuillez procéder au paiement de 99€ HT pour valider votre réservation</li>
                  <li>Dès réception du paiement, vous recevrez la confirmation finale avec le lien Teams</li>
                </ul>
              </div>

              {/* Affichage du prix */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Prix HT :</span>
                  <span className="font-semibold text-gray-900">{APPOINTMENT_PRICE_HT}€</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">TVA (8.5%) :</span>
                  <span className="font-semibold text-gray-900">{(APPOINTMENT_PRICE_HT * VAT_RATE).toFixed(2)}€</span>
                </div>
                <div className="border-t border-gray-300 pt-2 flex justify-between">
                  <span className="text-gray-700 font-semibold">Total TTC :</span>
                  <span className="text-lg font-bold text-[#0087b2]">{(APPOINTMENT_PRICE_TTC / 100).toFixed(2)}€</span>
                </div>
              </div>

              <div className="flex gap-3 pt-6">
                <Button
                  onClick={handleCancelPayment}
                  disabled={isLoading}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-md disabled:opacity-50"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handlePayment}
                  disabled={isLoading}
                  className="flex-1 bg-[#0087b2] hover:bg-[#006a8a] text-white font-semibold py-2 rounded-md disabled:opacity-50"
                >
                  {isLoading ? 'Traitement...' : 'Payer'}
                </Button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center py-8 space-y-6">
              <div>
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Pré-réservation confirmée !</h3>
                <p className="text-gray-600 mb-4">
                  Votre créneau a été pré-réservé avec succès.
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                <p className="text-sm text-gray-700 mb-2">
                  <strong>Prochaines étapes :</strong>
                </p>
                <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
                  <li>Veuillez procéder au paiement de 99€ HT pour valider votre réservation</li>
                  <li>Dès réception du paiement, vous recevrez la confirmation finale avec le lien Teams</li>
                </ul>
              </div>

              <Button
                onClick={handleClose}
                className="w-full bg-[#0087b2] hover:bg-[#006a8a] text-white font-semibold py-2 rounded-md"
              >
                Retourner au site
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
