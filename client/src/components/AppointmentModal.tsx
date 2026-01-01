import { useState, useRef, useEffect } from 'react';
import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';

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
  const [step, setStep] = useState<'form' | 'calendly' | 'success'>('form');
  const [isLoading, setIsLoading] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const sendEmailMutation = trpc.appointment.sendPreReservationEmail.useMutation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.firstName && formData.lastName && formData.email && formData.phone) {
      // Sauvegarder les données dans sessionStorage pour la page de callback
      sessionStorage.setItem('appointmentFormData', JSON.stringify(formData));
      setStep('calendly');
    }
  };

  // Écouter les événements Calendly
  useEffect(() => {
    if (step === 'calendly' && open) {
      const handleMessage = (e: MessageEvent) => {
        // Calendly envoie un événement quand un créneau est sélectionné
        if (e.data.event && e.data.event === 'calendly.event_scheduled') {
          const eventData = e.data.payload;
          handleSlotSelected(eventData);
        }
      };

      window.addEventListener('message', handleMessage);
      return () => window.removeEventListener('message', handleMessage);
    }
  }, [step, open]);

  const handleSlotSelected = async (eventData: any) => {
    try {
      setIsLoading(true);

      // Extraire la date/heure du créneau Calendly
      const slotDateTime = eventData?.start_time || new Date().toISOString();

      // Envoyer l'email via tRPC
      await sendEmailMutation.mutateAsync({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        slotDateTime: slotDateTime,
      });

      setStep('success');
    } catch (error) {
      console.error('Erreur lors de l\'envoi de l\'email:', error);
      alert('Erreur lors de la confirmation. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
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
    sessionStorage.removeItem('appointmentFormData');
    onOpenChange(false);
  };

  const handleBackToForm = () => {
    setStep('form');
  };

  if (!open) return null;

  const fullName = `${formData.firstName} ${formData.lastName}`;
  const calendlyUrl = `https://calendly.com/samanthapl/rdv-exploratoire-high-level-business?name=${encodeURIComponent(fullName)}&email=${encodeURIComponent(formData.email)}&a1=${encodeURIComponent(formData.phone)}&a2=${encodeURIComponent(formData.subject)}`;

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

          {step === 'calendly' && (
            <div className="space-y-4">
              <p className="text-gray-700 mb-4">
                Sélectionnez un créneau disponible :
              </p>
              <iframe
                ref={iframeRef}
                src={calendlyUrl}
                width="100%"
                height="600"
                frameBorder="0"
                title="Calendly"
                className="rounded-md"
              />
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  onClick={handleBackToForm}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-md"
                >
                  Retour
                </Button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">✓</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Pré-réservation confirmée !</h3>
              <p className="text-gray-600 mb-6">
                Un email de confirmation a été envoyé à {formData.email}. Vous recevrez le lien de paiement dans les prochaines heures.
              </p>
              <Button
                onClick={handleClose}
                className="w-full bg-[#0087b2] hover:bg-[#006a8a] text-white font-semibold py-2 rounded-md"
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
