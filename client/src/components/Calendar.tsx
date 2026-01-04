import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Créneaux par jour de la semaine (0=dimanche, 1=lundi, ...)
const SLOTS_BY_WEEKDAY: Record<number, string[]> = {
  1: ['9h00', '10h00', '11h00', '14h00', '15h00'], // Lundi
  2: ['9h00', '10h00', '11h00', '14h00', '15h00'], // Mardi
  3: [],                                           // Mercredi → fermé
  4: ['9h00', '10h00', '11h00', '14h00', '15h00'], // Jeudi
  5: ['9h00', '10h00', '11h00', '14h00', '15h00', '16h00', '17h00', '18h00'], // Vendredi
  6: [],                                           // Samedi → fermé
  0: [],                                           // Dimanche → fermé
};

interface CalendarProps {
  onDateSelect: (date: Date) => void;
  selectedDate?: Date | null;
  availableDates?: Date[];
  minDate?: Date;
  maxDate?: Date;
}

export const Calendar: React.FC<CalendarProps> = ({
  onDateSelect,
  selectedDate,
  availableDates = [],
  minDate = new Date(),
  maxDate,
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date(minDate));
  const TODAY = new Date();

  const daysOfWeek = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  // Get all dates in the current month
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    // First day of the month
    const firstDay = new Date(year, month, 1);
    // Last day of the month
    const lastDay = new Date(year, month + 1, 0);

    // Get the day of week for the first day (0 = Sunday, 1 = Monday, etc.)
    // We need to adjust because our week starts on Monday (0 = Monday)
    const startDate = new Date(firstDay);
    const dayOfWeek = firstDay.getDay();
    const adjustedDayOfWeek = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Convert to Monday = 0
    startDate.setDate(startDate.getDate() - adjustedDayOfWeek);

    const days: (Date | null)[] = [];
    const current = new Date(startDate);

    // Fill the calendar grid (6 weeks max)
    for (let i = 0; i < 42; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return days;
  }, [currentMonth]);

  // Helper pour comparer deux dates
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  // Vérifier si un jour de la semaine est fermé (aucun créneau disponible)
  const isClosedWeekday = (date: Date) => {
    const weekday = date.getDay(); // 0=dimanche ... 6=samedi
    return (SLOTS_BY_WEEKDAY[weekday] ?? []).length === 0;
  };

  // Vérifier si une date a au moins un créneau disponible
  const hasAnyAvailabilityForDate = (date: Date) => {
    return availableDates.some((d) => isSameDay(d, date));
  };

  // Vérifier si une date doit être désactivée
  const isDateDisabled = (date: Date | null) => {
    if (!date) return true;
    if (isClosedWeekday(date)) return true; // Jour fermé
    if (!hasAnyAvailabilityForDate(date)) return true; // Pas de disponibilité
    return false;
  };

  const isDateAvailable = (date: Date | null) => {
    return !isDateDisabled(date);
  };

  const isDateInCurrentMonth = (date: Date | null) => {
    if (!date) return false;
    return date.getMonth() === currentMonth.getMonth() && date.getFullYear() === currentMonth.getFullYear();
  };

  const isDateSelected = (date: Date | null) => {
    if (!date || !selectedDate) return false;
    return isSameDay(date, selectedDate);
  };

  const isDateToday = (date: Date | null) => {
    if (!date) return false;
    return isSameDay(date, TODAY);
  };

  const handlePrevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1)
    );
  };

  const handleDateClick = (date: Date | null) => {
    if (date && !isDateDisabled(date)) {
      onDateSelect(new Date(date));
    }
  };

  const monthName = currentMonth.toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="w-full">
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={handlePrevMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Mois précédent"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h3 className="text-lg font-semibold text-gray-800 capitalize">
          {monthName}
        </h3>
        <button
          onClick={handleNextMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Mois suivant"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 gap-2 mb-4">
        {daysOfWeek.map((day, index) => (
          <div
            key={`day-${index}`}
            className="text-center font-semibold text-gray-600 text-sm py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((date, index) => {
          const isCurrentMonth = isDateInCurrentMonth(date);
          const isDisabled = isDateDisabled(date);
          const isSelected = isDateSelected(date);
          const isToday = isDateToday(date);

          return (
            <button
              key={index}
              onClick={() => date && handleDateClick(date)}
              disabled={isDisabled}
              className={`
                aspect-square rounded-lg font-medium text-sm transition-all
                ${
                  !date
                    ? 'bg-white text-transparent cursor-default'
                    : !isCurrentMonth
                      ? 'bg-gray-50 text-gray-300 cursor-default'
                      : isDisabled
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed opacity-60'
                        : isSelected
                          ? 'bg-blue-500 text-white shadow-md ring-2 ring-blue-300 hover:bg-blue-600'
                          : isToday
                            ? 'bg-[#59c13a] text-white border-2 border-[#4a9d2f] hover:bg-[#4fb530] cursor-pointer'
                            : 'bg-blue-100 text-gray-800 hover:bg-blue-200 cursor-pointer'
                }
              `}
            >
              {date?.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
};
