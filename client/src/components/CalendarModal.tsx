'use client';

import React, { useState, useEffect } from 'react';
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isWithinInterval } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

const TODAY = new Date(); // Date du jour (client)

// Format time in client's local timezone
function formatLocalTime(mysqlUtc: string): string {
  const d = new Date(mysqlUtc.replace(' ', 'T') + 'Z');
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d).replace(':', 'h');
}

// Get client's timezone
function getClientTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

// Convertit un slot '9h00' -> '09:00' pour comparer facilement avec des dates
function slotToHHMM(slot: string): string {
  const [h, m] = slot.split('h');
  const hh = h.padStart(2, '0');
  const mm = (m ?? '00').padStart(2, '0');
  return `${hh}:${mm}`;
}

// Dates facilement bloquables depuis un dashboard (ex: vacances, congés)
const BLOCKED_DATES: Date[] = [
  // new Date(2026, 0, 10), // exemple : 10 janvier 2026 bloqué
  // new Date(2026, 0, 20),
];

// ✅ FIX #1: Créneaux corrigés (15h00 pour Lun/Mar/Jeu, sans doublons)
const SLOTS_BY_WEEKDAY: Record<number, string[]> = {
  1: ['9h00', '10h00', '11h00', '14h00', '15h00'], // Lundi: 9h-15h
  2: ['9h00', '10h00', '11h00', '14h00', '15h00'], // Mardi: 9h-15h
  3: [],                                           // Mercredi → fermé
  4: ['9h00', '10h00', '11h00', '14h00', '15h00'], // Jeudi: 9h-15h
  5: ['9h00', '10h00', '11h00', '14h00', '15h00', '16h00', '17h00', '18h00'], // Vendredi: 9h-12h et 15h-18h
  6: [],                                           // Samedi → fermé
  0: [],                                           // Dimanche → fermé
};

// ✅ FIX #2: Helpers pour désactiver les jours fermés et sans dispo
const isSameDay2 = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const isClosedWeekday = (date: Date) => {
  const weekday = date.getDay(); // 0=dimanche ... 6=samedi
  return (SLOTS_BY_WEEKDAY[weekday] ?? []).length === 0;
};

export function CalendarModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [currentMonth, setCurrentMonth] = useState(TODAY);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());

  // Récupérer les créneaux réservés pour les 30 prochains jours
  const { data: slotsData } = trpc.appointment.getSlotsInRange.useQuery(
    {
      from: TODAY.toISOString(),
      to: addDays(TODAY, 30).toISOString(),
    },
    {
      enabled: isOpen,
    }
  );

  // Mettre à jour les créneaux réservés quand les données arrivent
  useEffect(() => {
    if (slotsData) {
      // Les créneaux retournés sont les DISPONIBLES
      // On doit calculer les créneaux réservés en comparant avec tous les créneaux possibles
      const availableSlotIds = new Set(slotsData.map(s => s.id));
      const reserved = new Set<string>();
      
      // Pour chaque jour de la plage, on vérifie quels créneaux sont réservés
      for (let i = 0; i < 30; i++) {
        const date = addDays(TODAY, i);
        const dayOfWeek = date.getDay();
        const possibleSlots = SLOTS_BY_WEEKDAY[dayOfWeek as keyof typeof SLOTS_BY_WEEKDAY];
        
        // Marquer les créneaux qui ne sont pas dans la liste des disponibles
        possibleSlots.forEach(slot => {
          const slotKey = `${format(date, 'yyyy-MM-dd')}-${slot}`;
          // Si le créneau n'est pas trouvé dans les disponibles, il est réservé
          const isBooked = !slotsData.some(s => {
            const slotDate = new Date(s.startTime);
            return (
              format(slotDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd') &&
              format(slotDate, 'HH:mm') === slotToHHMM(slot)
            );
          });
          if (isBooked) {
            reserved.add(slotKey);
          }
        });
      }
      setBookedSlots(reserved);
    }
  }, [slotsData]);

  const thirtyDaysFromNow = addDays(TODAY, 30);
  const allowedRange = { start: TODAY, end: thirtyDaysFromNow };

  // Générer les jours du mois affiché
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Premier jour du calendrier (lundi = début)
  const startDayOfWeek = monthStart.getDay(); // 0=dimanche → on veut lundi en premier
  const adjustedStartOffset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;

  // Jours à afficher avant le 1er du mois
  const prevMonthDays = [];
  const prevMonthLastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 0).getDate();
  for (let i = adjustedStartOffset - 1; i >= 0; i--) {
    prevMonthDays.push(prevMonthLastDay - i);
  }

  // Jours à afficher après la fin du mois (pour remplir la grille)
  const totalCellsSoFar = prevMonthDays.length + monthDays.length + 7; // +7 pour les headers
  const remainingCells = Math.max(0, 42 - totalCellsSoFar); // 6 lignes max

  const isDateBlocked = (date: Date) => {
    return BLOCKED_DATES.some(blocked => isSameDay(blocked, date));
  };

  // ✅ FIX #2: Vérifier si jour fermé OU pas de créneaux dispo
  const isDateDisabled = (date: Date) => {
    if (isClosedWeekday(date)) return true; // Jour fermé
    if (isDateBlocked(date)) return true; // Jour bloqué
    
    const dayOfWeek = date.getDay();
    const possibleSlots = SLOTS_BY_WEEKDAY[dayOfWeek as keyof typeof SLOTS_BY_WEEKDAY];
    const inRange = isWithinInterval(date, allowedRange);
    
    if (!inRange) return true; // Hors plage
    
    // Vérifier s'il y a au moins un créneau disponible pour cette date
    const hasAvailableSlots = possibleSlots.some(slot => {
      const slotKey = `${format(date, 'yyyy-MM-dd')}-${slot}`;
      return !bookedSlots.has(slotKey);
    });
    
    return !hasAvailableSlots;
  };

  const isDateAvailable = (date: Date) => {
    return !isDateDisabled(date);
  };

  const handleDateClick = (date: Date) => {
    if (isDateAvailable(date)) {
      setSelectedDate(date);
      setSelectedSlot(null); // reset slot quand on change de date
    }
  };

  const handleSlotClick = (slot: string) => {
    setSelectedSlot(slot);
  };

  const getSlotsForDate = () => {
    if (!selectedDate) return [];
    const dayOfWeek = selectedDate.getDay();
    const allSlots = SLOTS_BY_WEEKDAY[dayOfWeek as keyof typeof SLOTS_BY_WEEKDAY];
    // Filtrer les créneaux réservés
    return allSlots.filter(slot => {
      const slotKey = `${format(selectedDate, 'yyyy-MM-dd')}-${slot}`;
      return !bookedSlots.has(slotKey);
    });
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
          {/* Header */}
          <div className="bg-[#003366] text-white text-center py-5 px-6 flex justify-between items-center">
            <h2 className="text-xl font-semibold flex-1">Réservez votre rendez-vous</h2>
            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Sélectionnez une date</h3>

            {/* Navigation mois */}
            <div className="flex justify-between items-center mb-4">
              <button
                onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1))}
                className="p-2 hover:bg-gray-100 rounded"
              >
                <ChevronLeft className="w-6 h-6 text-gray-600" />
              </button>
              <span className="text-lg font-semibold">
                {format(currentMonth, 'MMMM yyyy', { locale: fr })}
              </span>
              <button
                onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1))}
                className="p-2 hover:bg-gray-100 rounded"
              >
                <ChevronRight className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            {/* Grille calendrier */}
            <div className="grid grid-cols-7 gap-2 mb-8">
              {/* Headers */}
              {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, index) => (
                <div key={`day-${index}`} className="text-center text-sm font-semibold text-gray-600 py-1">
                  {day}
                </div>
              ))}

              {/* Jours mois précédent */}
              {prevMonthDays.map((day, i) => (
                <div key={`prev-${i}`} className="aspect-square flex items-center justify-center rounded-lg bg-gray-200 text-gray-500 text-sm">
                  {day}
                </div>
              ))}

              {/* Jours du mois */}
              {monthDays.map(date => {
                const disabled = isDateDisabled(date);
                const isToday = isSameDay2(date, TODAY);
                const isSelected = selectedDate && isSameDay2(date, selectedDate);

                let className = 'aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition';

                // ✅ FIX #2: Appliquer la classe disabled si jour fermé ou pas de dispo
                if (disabled) {
                  className += ' bg-[#e8e8e8] text-gray-500 cursor-not-allowed opacity-60';
                } else if (isSelected) {
                  className += ' bg-[#003366] text-white cursor-pointer hover:bg-[#002244]';
                } else if (isToday) {
                  // ✅ FIX #3: Jour actuel en vert (couleur du logo)
                  className += ' bg-[#59c13a] text-white border-2 border-[#4a9d2f] cursor-pointer hover:bg-[#4fb530]';
                } else {
                  className += ' bg-[#4A90E2] text-white cursor-pointer hover:bg-[#357abd]';
                }

                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => handleDateClick(date)}
                    disabled={disabled}
                    className={className}
                  >
                    {format(date, 'd')}
                  </button>
                );
              })}

              {/* Jours mois suivant pour remplir */}
              {Array.from({ length: remainingCells }, (_, i) => (
                <div key={`next-${i}`} className="aspect-square flex items-center justify-center rounded-lg bg-gray-200 text-gray-500 text-sm">
                  {i + 1}
                </div>
              ))}
            </div>

            {/* Info sélection */}
            {selectedDate && selectedSlot && (
              <div className="bg-gray-50 rounded-lg p-3 mb-6 text-sm text-gray-700">
                Vous avez sélectionné : <strong>{format(selectedDate, 'EEEE d MMMM yyyy', { locale: fr })}</strong> à <strong>{selectedSlot}</strong>
              </div>
            )}

            {/* Créneaux horaires */}
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Créneaux disponibles</h3>
            <p className="text-sm text-gray-500 mb-4">
              Heure locale ({getClientTimezone()})
            </p>
            {selectedDate ? (
              getSlotsForDate().length > 0 ? (
                <div className="grid grid-cols-3 gap-3 mb-8">
                  {getSlotsForDate().map(slot => {
                    const slotKey = selectedDate ? `${format(selectedDate, 'yyyy-MM-dd')}-${slot}` : '';
                    const isBooked = bookedSlots.has(slotKey);
                    
                    return (
                      <button
                        key={slot}
                        onClick={() => !isBooked && handleSlotClick(slot)}
                        disabled={isBooked}
                        className={`py-3 px-4 rounded-full font-medium transition border-2 ${
                          isBooked
                            ? 'bg-gray-300 text-gray-500 border-gray-300 cursor-not-allowed opacity-50'
                            : selectedSlot === slot
                            ? 'bg-[#4A90E2] text-white border-[#4A90E2]'
                            : 'bg-white text-[#4A90E2] border-[#4A90E2] hover:bg-[#f0f8ff]'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-4">Aucun créneau disponible ce jour</p>
              )
            ) : (
              <p className="text-center text-gray-500 py-4">Veuillez d'abord sélectionner une date</p>
            )}

            {/* Boutons */}
            <div className="flex gap-4">
              <button 
                onClick={onClose}
                className="flex-1 py-3 px-6 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition"
              >
                Annuler
              </button>
              <button
                disabled={!selectedDate || !selectedSlot}
                onClick={() => {
                  if (selectedDate && selectedSlot) {
                    toast.success(`Réservation confirmée : ${format(selectedDate, 'EEEE d MMMM yyyy', { locale: fr })} à ${selectedSlot}`);
                    onClose();
                  }
                }}
                className="flex-1 py-3 px-6 rounded-lg font-semibold transition disabled:bg-gray-300 disabled:cursor-not-allowed disabled:text-gray-500 text-white bg-[#003366] hover:bg-[#002244]"
              >
                Continuer
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
