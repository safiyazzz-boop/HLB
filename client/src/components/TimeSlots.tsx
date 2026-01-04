import React from 'react';

interface TimeSlotsProps {
  timeSlots: string[];
  selectedTime?: string | null;
  onTimeSelect: (time: string) => void;
  disabled?: boolean;
}

export const TimeSlots: React.FC<TimeSlotsProps> = ({
  timeSlots,
  selectedTime,
  onTimeSelect,
  disabled = false,
}) => {
  return (
    <div className="w-full">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Créneaux disponibles
      </h3>
      <div className="flex flex-wrap gap-3">
        {timeSlots.map((time) => (
          <button
            key={time}
            onClick={() => onTimeSelect(time)}
            disabled={disabled}
            className={`
              px-4 py-2 rounded-lg font-medium text-sm transition-all
              ${
                selectedTime === time
                  ? 'bg-blue-500 text-white shadow-md ring-2 ring-blue-300'
                  : 'bg-blue-100 text-gray-800 hover:bg-blue-200 cursor-pointer border border-blue-200'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {time}
          </button>
        ))}
      </div>
    </div>
  );
};
