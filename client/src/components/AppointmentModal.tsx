import { useState } from 'react';
import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ReferralCodeInput } from './ReferralCodeInput';
import { trpc } from '@/lib/trpc';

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
  const [step, setStep] = useState<'form' | 'calendly' | 'payment'>('form');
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

  // TODO: Implement Calendly event cancellation later
  // const cancelEventMutation = trpc.appointment.cancelEvent.useMutation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.firstName && formData.lastName && formData.email && formData.phone) {
      setStep('calendly');
    }
  };

  // Calendly event listener for slot selection
  React.useEffect(() => {
    if (step !== 'calendly') return;

    const handleCalendlyEvent = (e: any) => {
      // Check if event comes from Calendly
      if (e.origin !== 'https://calendly.com') return;
      
      if (e.data.event && e.data.event.indexOf('calendly.') === 0) {
        console.log('Calendly event received:', e.data.event, e.data);
        
        // Detect when user schedules an event
        if (e.data.event === 'calendly.event_scheduled') {
          // Store the event URI for potential cancellation
          const eventData = e.data.payload?.event;
          if (eventData && eventData.uri) {
            setCalendlyEventUri(eventData.uri);
            setSelectedSlot('confirmed');
            console.log('Calendly event scheduled:', eventData.uri);
          }
        }
        // Also detect when a date/time is selected (before scheduling)
        else if (e.data.event === 'calendly.date_and_time_selected') {
          console.log('Calendly slot selected');
          setSelectedSlot('selected');
        }
      }
    };

    window.addEventListener('message', handleCalendlyEvent);
    return () => window.removeEventListener('message', handleCalendlyEvent);
  }, [step]);

  const handlePaymentSubmit = async () => {
    if (onSubmit && selectedSlot) {
      await onSubmit(formData);
    }
  };

  const handleCancel = () => {
    // Note: In a production environment, we would cancel the Calendly event here
    // For now, we just reset the modal state
    // TODO: Implement Calendly event cancellation via API
    
    // Reset state when canceling
    setStep('form');
    setSelectedSlot(null);
    setCalendlyEventUri(null);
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

  const price = 49;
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

        {/* Contenu blanc scrollable */}
        <div className="flex-1 overflow-y-auto">
          {step === 'form' && (
            <form onSubmit={handleFormSubmit} className="p-8 space-y-4">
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

              <div className="flex gap-3">
                <Button
                  onClick={handleCancel}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-md"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-[#0087b2] hover:bg-[#006a8a] text-white font-semibold py-2 rounded-md"
                >
                  Continuer vers le calendrier
                </Button>
              </div>
            </form>
          )}

          {step === 'calendly' && (
            <div className="p-8 space-y-4">
              <p className="text-gray-700 mb-4">Sélectionnez un créneau disponible :</p>

              {/* Calendly iframe with pre-filled data */}
              <div className="rounded-md overflow-hidden" style={{ height: '600px' }}>
                <iframe
                  src={`https://calendly.com/samanthapl/rdv-exploratoire-high-level-business?back=1&month=2025-12&name=${encodeURIComponent(formData.firstName + ' ' + formData.lastName)}&email=${encodeURIComponent(formData.email)}&hide_event_type_details=1&hide_gdpr_block=1`}
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  title="Calendly Booking"
                  allow="geolocation; microphone; camera"
                  style={{ border: 'none' }}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleCancel}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-md"
                >
                  Annuler
                </Button>
                <Button
                  onClick={() => setStep('payment')}
                  disabled={!selectedSlot}
                  className="flex-1 bg-[#0087b2] hover:bg-[#006a8a] disabled:bg-gray-300 text-white font-semibold py-2 rounded-md"
                >
                  Continuer au paiement
                </Button>
              </div>
              <p className="text-sm text-gray-600 text-center pt-2">
                {selectedSlot
                  ? '✓ Créneau sélectionné. Cliquez sur "Continuer au paiement".'
                  : 'Sélectionnez un créneau dans le calendrier ci-dessus.'}
              </p>
            </div>
          )}

          {step === 'payment' && (
            <div className="p-8 space-y-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  <strong>✓ Créneau sélectionné</strong><br/>
                  Vous recevrez un email de confirmation avec le lien de réunion après le paiement.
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
                  disabled={isLoading}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-md"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handlePaymentSubmit}
                  disabled={isLoading || !selectedSlot}
                  className="flex-1 bg-[#0087b2] hover:bg-[#006a8a] disabled:bg-gray-300 text-white font-semibold py-2 rounded-md"
                >
                  {isLoading ? 'Paiement en cours...' : 'Confirmer et payer'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
