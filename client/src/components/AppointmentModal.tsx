import { useState, useEffect } from 'react';
import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ReferralCodeInput } from './ReferralCodeInput';
import { trpc } from '@/lib/trpc';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');

interface AppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: (data: AppointmentFormData) => Promise<void>;
  isLoading?: boolean;
}

export interface AppointmentFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  subject: string;
  calendlySlot?: string;
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}) => {
  const [step, setStep] = useState<'form' | 'calendly' | 'payment' | 'success'>('form');
  const [formData, setFormData] = useState<AppointmentFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    subject: '',
  });
  const [referralDiscount, setReferralDiscount] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [calendlyEventUri, setCalendlyEventUri] = useState<string | null>(null);
  const [preReservationId, setPreReservationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const preReserveMutation = trpc.appointment.preReserve.useMutation();
  const cancelPreReservationMutation = trpc.appointment.cancelPreReservation.useMutation();
  const createCheckoutSessionMutation = trpc.appointment.createCheckoutSession.useMutation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.firstName && formData.lastName && formData.email && formData.phone) {
      setStep('calendly');
    }
  };

  // Écoute Calendly pour détecter la sélection de créneau
  useEffect(() => {
    if (step !== 'calendly') return;

    const handleCalendlyEvent = async (e: any) => {
      if (e.data.event && e.data.event.indexOf('calendly.') === 0) {
        if (e.data.event === 'calendly.event_scheduled') {
          const eventData = e.data.payload?.event;
          if (eventData && eventData.uri) {
            setCalendlyEventUri(eventData.uri);
            setSelectedSlot('confirmed');

            // Pré-réservation côté backend
            try {
              setLoading(true);
              const res = await preReserveMutation.mutateAsync({
                creneauId: 1, // TODO: À remplacer par l'ID du créneau depuis Calendly
                email: formData.email,
                firstName: formData.firstName,
                lastName: formData.lastName,
                phone: formData.phone,
                company: formData.company,
                subject: formData.subject,
              });

              if (res.preReservationId) {
                setPreReservationId(res.preReservationId.toString());
                setStep('payment');
              } else {
                alert('Erreur lors de la pré-réservation');
                setStep('form');
              }
            } catch (error) {
              console.error('Erreur pré-réservation:', error);
              alert('Erreur lors de la pré-réservation');
              setStep('form');
            } finally {
              setLoading(false);
            }
          }
        }
      }
    };

    window.addEventListener('message', handleCalendlyEvent);
    return () => window.removeEventListener('message', handleCalendlyEvent);
  }, [step, formData, preReserveMutation]);

  const handlePaymentSubmit = async () => {
    if (!preReservationId) return;

    try {
      setLoading(true);
      const price = 99;
      const discountEuros = referralDiscount / 100;
      const priceAfterDiscount = Math.max(0, price - discountEuros);
      const amount = Math.round(priceAfterDiscount * 1.085 * 100); // TTC en centimes

      const { sessionId } = await createCheckoutSessionMutation.mutateAsync({
        rdvId: parseInt(preReservationId),
        amount,
      });

      const stripe = await stripePromise;
      if (stripe) {
        const { error } = await stripe.redirectToCheckout({ sessionId });
        if (error) {
          console.error('Erreur Stripe:', error);
          alert('Erreur lors du paiement');
        }
      }
    } catch (err) {
      console.error('Erreur paiement:', err);
      alert('Erreur lors du lancement du paiement');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (preReservationId) {
      try {
        await cancelPreReservationMutation.mutateAsync({ 
          rdvId: parseInt(preReservationId) 
        });
      } catch (error) {
        console.error('Erreur annulation:', error);
      }
    }

    setStep('form');
    setSelectedSlot(null);
    setCalendlyEventUri(null);
    setPreReservationId(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      subject: '',
    });
    setReferralDiscount(0);
    onOpenChange(false);
  };

  if (!open) return null;

  const price = 99;
  const discountEuros = referralDiscount / 100;
  const priceAfterDiscount = Math.max(0, price - discountEuros);
  const tva = (priceAfterDiscount * 0.085).toFixed(2);
  const ttc = (priceAfterDiscount * 1.085).toFixed(2);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-[550px] max-h-[90vh] overflow-hidden flex flex-col shadow-lg">
        {/* Header bleu */}
        <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] text-white px-10 py-7 rounded-t-lg flex items-center justify-between relative flex-shrink-0">
          <h2 className="text-2xl font-bold -tracking-[0.5px] leading-tight pr-12">
            Rendez-vous Exploratoire
          </h2>
          <button
            onClick={handleCancel}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center hover:opacity-80 transition-opacity"
            aria-label="Fermer"
          >
            <X size={28} />
          </button>
        </div>

        {/* Contenu */}
        <div className="flex-1 overflow-y-auto">
          {step === 'form' && (
            <form onSubmit={handleFormSubmit} className="p-8 space-y-4">
              {/* Champs du formulaire */}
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
                <label className="block text-sm font-semibold text-gray-700 mb-2">Entreprise</label>
                <Input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="Nom de votre entreprise"
                  className="rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Sujet du rendez-vous *</label>
                <textarea
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Décrivez brièvement le sujet de votre rendez-vous"
                  className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0087b2]"
                  rows={3}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-[#0087b2] hover:bg-[#006a8a] text-white font-semibold py-2 rounded-md"
              >
                Continuer vers le calendrier
              </Button>
            </form>
          )}

          {step === 'calendly' && (
            <div className="p-8 space-y-4">
              <p className="text-gray-700 mb-4">Sélectionnez un créneau disponible :</p>

              {/* Calendly iframe */}
              <div className="rounded-md overflow-hidden" style={{ height: '600px' }}>
                <iframe
                  src={`https://calendly.com/samanthapl/rdv-exploratoire-high-level-business?back=1&embed_domain=${window.location.hostname}&name=${encodeURIComponent(formData.firstName + ' ' + formData.lastName)}&email=${encodeURIComponent(formData.email)}&hide_event_type_details=1&hide_gdpr_block=1`}
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  title="Calendly Booking"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => setStep('form')}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-md"
                >
                  Retour
                </Button>
              </div>
              <p className="text-sm text-gray-600 text-center pt-2">
                Sélectionnez un créneau dans le calendrier ci-dessus.
              </p>
            </div>
          )}

          {step === 'payment' && (
            <div className="p-8 space-y-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  <strong>✓ Créneau sélectionné</strong><br/>
                  Vous recevrez un email de confirmation après le paiement.
                </p>
              </div>

              <ReferralCodeInput onCodeApplied={(discount) => setReferralDiscount(discount)} />

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Prix HT :</span>
                  <span>{priceAfterDiscount.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>TVA (8,5%) :</span>
                  <span>{tva} €</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total TTC :</span>
                  <span>{ttc} €</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleCancel}
                  disabled={loading}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-md"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handlePaymentSubmit}
                  disabled={loading || !selectedSlot}
                  className="flex-1 bg-[#0087b2] hover:bg-[#006a8a] disabled:bg-gray-300 text-white font-semibold py-2 rounded-md"
                >
                  {loading ? 'Paiement en cours...' : 'Confirmer et payer'}
                </Button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="p-8 text-center">
              <h3 className="text-2xl font-bold text-green-600 mb-4">Paiement réussi !</h3>
              <p className="text-gray-700">Votre rendez-vous est confirmé. Vous recevrez un email avec le lien Teams.</p>
              <Button
                onClick={() => {
                  setStep('form');
                  onOpenChange(false);
                }}
                className="mt-6 bg-[#0087b2] hover:bg-[#006a8a] text-white"
              >
                Fermer
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
