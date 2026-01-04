import React, { useState, useMemo } from 'react';
import { X } from 'lucide-react';
import { Calendar } from './Calendar';
import { TimeSlots } from './TimeSlots';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (date: Date, time: string) => void;
  title?: string;
  subtitle?: string;
}

// Define available days of the week (0 = Monday, 6 = Sunday)
const AVAILABLE_DAYS = [0, 1, 3, 4]; // Monday, Tuesday, Thursday, Friday

// Define available time slots
const TIME_SLOTS = ['9h00', '10h00', '11h00', '14h00', '15h00', '16h00', '18h00'];

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Réservez votre rendez-vous exploratoire',
  subtitle = 'Sélectionnez une date',
}) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  // Generate available dates for the next 30 days
  const availableDates = useMemo(() => {
    const dates: Date[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);

      // Check if the day is available (Monday=1, Tuesday=2, etc.)
      const dayOfWeek = date.getDay();
      const adjustedDay = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Convert to Monday=0

      if (AVAILABLE_DAYS.includes(adjustedDay)) {
        dates.push(date);
      }
    }

    return dates;
  }, []);

  const handleConfirm = () => {
    if (selectedDate && selectedTime) {
      onConfirm(selectedDate, selectedTime);
      setSelectedDate(null);
      setSelectedTime(null);
    }
  };

  const handleClose = () => {
    setSelectedDate(null);
    setSelectedTime(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-blue-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-blue-500 rounded-lg transition-colors"
            aria-label="Fermer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Calendar Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              {subtitle}
            </h3>
            <Calendar
              onDateSelect={setSelectedDate}
              selectedDate={selectedDate}
              availableDates={availableDates}
              minDate={new Date()}
            />
          </div>

          {/* Time Slots Section */}
          {selectedDate && (
            <TimeSlots
              timeSlots={TIME_SLOTS}
              selectedTime={selectedTime}
              onTimeSelect={setSelectedTime}
            />
          )}

          {/* Selected Info */}
          {selectedDate && selectedTime && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Date sélectionnée :</span>{' '}
                {selectedDate.toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <p className="text-sm text-gray-700 mt-2">
                <span className="font-semibold">Horaire sélectionné :</span>{' '}
                {selectedTime}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex gap-3 rounded-b-2xl border-t border-gray-200">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 font-semibold rounded-lg hover:bg-gray-400 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedDate || !selectedTime}
            className={`
              flex-1 px-4 py-2 font-semibold rounded-lg transition-colors
              ${
                selectedDate && selectedTime
                  ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            Continuer
          </button>
        </div>
      </div>
    </div>
  );
};
