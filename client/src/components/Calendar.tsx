import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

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

  const isDateAvailable = (date: Date | null) => {
    if (!date) return false;
    return availableDates.some(
      (d) =>
        d.getFullYear() === date.getFullYear() &&
        d.getMonth() === date.getMonth() &&
        d.getDate() === date.getDate()
    );
  };

  const isDateInCurrentMonth = (date: Date | null) => {
    if (!date) return false;
    return date.getMonth() === currentMonth.getMonth() && date.getFullYear() === currentMonth.getFullYear();
  };

  const isDateSelected = (date: Date | null) => {
    if (!date || !selectedDate) return false;
    return (
      date.getFullYear() === selectedDate.getFullYear() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getDate() === selectedDate.getDate()
    );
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
    if (date && isDateAvailable(date)) {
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
          const isAvailable = isDateAvailable(date);
          const isSelected = isDateSelected(date);

          return (
            <button
              key={index}
              onClick={() => date && handleDateClick(date)}
              disabled={!isAvailable}
              className={`
                aspect-square rounded-lg font-medium text-sm transition-all
                ${
                  !date
                    ? 'bg-white text-transparent cursor-default'
                    : !isCurrentMonth
                      ? 'bg-gray-50 text-gray-300 cursor-default'
                      : isAvailable
                        ? isSelected
                          ? 'bg-blue-500 text-white shadow-md ring-2 ring-blue-300'
                          : 'bg-blue-100 text-gray-800 hover:bg-blue-200 cursor-pointer'
                        : 'bg-gray-200 text-gray-500 cursor-default'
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
