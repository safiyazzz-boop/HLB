'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

export interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CALENDLY_URL = 'https://calendly.com/samanthapl/rdv-exploratoire-high-level-business';

export const BookingModal: React.FC<BookingModalProps> = ({ open, onOpenChange }) => {
  const [isScheduled, setIsScheduled] = useState(false);

  useEffect(() => {
    if (!open) {
      setIsScheduled(false);
      return;
    }

    const handleCalendlyEvent = (e: Event) => {
      const event = e as any;
      
      if (event.detail?.type === 'calendly.event_scheduled') {
        setIsScheduled(true);
        toast.success('Pré-réservation confirmée !');
        
        // Auto-close after 3 seconds
        setTimeout(() => {
          onOpenChange(false);
        }, 3000);
      }
    };

    window.addEventListener('calendly.event_scheduled', handleCalendlyEvent);
    return () => window.removeEventListener('calendly.event_scheduled', handleCalendlyEvent);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-blue-800 text-white p-6 flex justify-between items-center flex-shrink-0">
          <h2 className="text-2xl font-bold">Réservez votre rendez-vous</h2>
          <button
            onClick={() => onOpenChange(false)}
            className="text-white hover:text-gray-200 text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {!isScheduled ? (
            <div className="w-full h-full" style={{ minHeight: '600px' }}>
              <iframe
                src={CALENDLY_URL}
                width="100%"
                height="100%"
                frameBorder="0"
                title="Calendly"
                style={{ border: 'none', display: 'block' }}
              />
            </div>
          ) : (
            <div className="p-8 flex flex-col items-center justify-center min-h-[400px]">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Pré-réservation confirmée !</h3>
              <p className="text-gray-600 text-center mb-4">
                Votre rendez-vous a été réservé. Un email de confirmation a été envoyé à votre adresse email.
              </p>
              <p className="text-sm text-gray-500">
                Fermeture automatique dans quelques secondes...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
