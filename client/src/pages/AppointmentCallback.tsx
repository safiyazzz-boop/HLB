import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';

export default function AppointmentCallback() {
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sendNotificationMutation = trpc.appointment.notifyOwnerOfReservation.useMutation();

  useEffect(() => {
    const processCallback = async () => {
      try {
        // Récupérer les paramètres de l'URL
        const params = new URLSearchParams(window.location.search);
        const formData = sessionStorage.getItem('appointmentFormData');
        
        if (!formData) {
          throw new Error('Données de formulaire manquantes');
        }

        const parsedFormData = JSON.parse(formData);
        
        // Récupérer les paramètres Calendly
        const startTime = params.get('invitee.start_time') || new Date().toISOString();

        // Envoyer la notification au propriétaire
        await sendNotificationMutation.mutateAsync({
          firstName: parsedFormData.firstName,
          lastName: parsedFormData.lastName,
          email: parsedFormData.email,
          phone: parsedFormData.phone,
          subject: parsedFormData.subject,
          slotDateTime: startTime,
        });

        // Nettoyer le sessionStorage
        sessionStorage.removeItem('appointmentFormData');

        // Rediriger vers la page de remerciement
        setTimeout(() => {
          setLocation('/appointment-thank-you');
        }, 1500);
      } catch (err) {
        console.error('Erreur lors du traitement du callback:', err);
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
        setIsProcessing(false);
      }
    };

    processCallback();
  }, [sendNotificationMutation, setLocation]);

  if (isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#004c85] to-[#0087b2]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Traitement de votre réservation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#004c85] to-[#0087b2]">
        <div className="text-center">
          <p className="text-white text-lg mb-4">Erreur : {error}</p>
          <button
            onClick={() => setLocation('/')}
            className="bg-white text-[#004c85] px-6 py-2 rounded-md font-semibold hover:bg-gray-100"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  return null;
}
