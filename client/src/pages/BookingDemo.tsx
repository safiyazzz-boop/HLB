import React, { useState } from 'react';
import { BookingModal } from '../components/BookingModal';

export const BookingDemo: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<{
    date: Date;
    time: string;
  } | null>(null);
  
  // Debug logging
  React.useEffect(() => {
    console.log('[BookingDemo] isModalOpen =', isModalOpen);
  }, [isModalOpen]);
  
  const handleOpenChange = (next: boolean) => {
    console.log('[BookingDemo] onOpenChange ->', next, 'stack:', new Error().stack);
    setIsModalOpen(next);
  };

  const handleBookingConfirm = (date: Date, time: string) => {
    setSelectedBooking({ date, time });
    setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Démo - Calendrier de Réservation
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Cliquez sur le bouton ci-dessous pour ouvrir le modal de réservation
        </p>

        {/* Demo Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
        >
          Ouvrir le Modal de Réservation
        </button>

        {/* Selected Booking Info */}
        {selectedBooking && (
          <div className="mt-8 p-6 bg-white rounded-lg shadow-md border-l-4 border-blue-600">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              ✅ Réservation Confirmée
            </h2>
            <div className="space-y-2">
              <p className="text-lg text-gray-700">
                <span className="font-semibold">Date :</span>{' '}
                {selectedBooking.date.toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <p className="text-lg text-gray-700">
                <span className="font-semibold">Horaire :</span>{' '}
                {selectedBooking.time}
              </p>
            </div>
            <button
              onClick={() => setSelectedBooking(null)}
              className="mt-4 px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
            >
              Réinitialiser
            </button>
          </div>
        )}

        {/* Modal */}
        <BookingModal
          open={isModalOpen}
          onOpenChange={handleOpenChange}
          onBookingComplete={(data) => {
            setSelectedBooking({ date: data.date, time: data.time });
          }}
        />
      </div>
    </div>
  );
};
