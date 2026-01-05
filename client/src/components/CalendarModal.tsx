'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isWithinInterval, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

const TODAY = new Date();

const BLOCKED_DATES: Date[] = [
  // new Date(2026, 0, 10),
];

function getClientTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

function parseMysqlUtc(mysqlUtc: string): Date {
  // "YYYY-MM-DD HH:mm:ss" -> Date UTC
  return new Date(mysqlUtc.replace(' ', 'T') + 'Z');
}

function toLocalDateKey(d: Date): string {
  // Clé en date locale du navigateur
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatLocalTime(mysqlUtc: string): string {
  const d = parseMysqlUtc(mysqlUtc);
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(d)
    .replace(':', 'h');
}

export function CalendarModal({ isOpen, onClose, onSlotSelected }: { isOpen: boolean; onClose: () => void; onSlotSelected?: (data: { slotId: number; date: Date; slot: { id: number; startTime: string; endTime: string } }) => void }) {
  const [currentMonth, setCurrentMonth] = useState(TODAY);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);
  const utils = trpc.useUtils();

  const thirtyDaysFromNow = addDays(TODAY, 30);
  const allowedRange = { start: TODAY, end: thirtyDaysFromNow };

  const { data: slotsData, refetch: refetchSlots, isFetching } =
    trpc.appointment.getSlotsInRange.useQuery(
      {
        from: TODAY.toISOString(),
        to: thirtyDaysFromNow.toISOString(),
      },
      {
        enabled: isOpen,
        staleTime: 0,
        refetchOnMount: 'always',
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
      }
    );

  // Reset + refetch à l'ouverture (évite état "stale" qui traîne)
  useEffect(() => {
    if (!isOpen) return;
    setSelectedDate(null);
    setSelectedSlotId(null);
    setCurrentMonth(TODAY);
    void refetchSlots();
  }, [isOpen, refetchSlots]);

  // Map: dayKey(local) -> slots disponibles (triés)
  const slotsByDay = useMemo(() => {
    const map = new Map<string, { id: number; startTime: string; endTime: string }[]>();

    for (const s of slotsData ?? []) {
      // ✅ robuste : "1" / 1 / true
      const available = Number((s as any).isAvailable) === 1;
      if (!available) continue;

      const dt = parseMysqlUtc((s as any).startTime);
      const key = toLocalDateKey(dt);

      const arr = map.get(key) ?? [];
      arr.push({
        id: (s as any).id,
        startTime: (s as any).startTime,
        endTime: (s as any).endTime,
      });
      map.set(key, arr);
    }

    for (const [k, arr] of Array.from(map.entries())) {
      arr.sort(
        (a: any, b: any) => parseMysqlUtc(a.startTime).getTime() - parseMysqlUtc(b.startTime).getTime()
      );
      map.set(k, arr);
    }

    return map;
  }, [slotsData]);

  const isDateBlocked = (date: Date) => BLOCKED_DATES.some((blocked) => isSameDay(blocked, date));

  const todayKey = useMemo(() => toLocalDateKey(new Date()), []);
  const selectedKey = selectedDate ? toLocalDateKey(selectedDate) : null;

  const isDateDisabled = (date: Date) => {
    if (isDateBlocked(date)) return true;
    if (!isWithinInterval(date, allowedRange)) return true;

    // DB-only: un jour est dispo s'il a au moins 1 slot disponible
    const key = toLocalDateKey(date);
    const list = slotsByDay.get(key);
    return !list || list.length === 0;
  };

  const handleDateClick = (date: Date) => {
    if (isDateDisabled(date)) return;
    setSelectedDate(date);
    setSelectedSlotId(null);
  };

  const slotsForSelectedDate = useMemo(() => {
    if (!selectedKey) return [];
    return slotsByDay.get(selectedKey) ?? [];
  }, [selectedKey, slotsByDay]);

  const selectedSlot = useMemo(() => {
    if (!selectedSlotId) return null;
    return slotsForSelectedDate.find((s) => s.id === selectedSlotId) ?? null;
  }, [selectedSlotId, slotsForSelectedDate]);

  // Debug logs
  useEffect(() => {
    if (selectedDate && selectedKey) {
      console.log('[CalendarModal] selectedDate:', selectedDate);
      console.log('[CalendarModal] selectedKey:', selectedKey);
      console.log('[CalendarModal] slotsByDay keys:', Array.from(slotsByDay.keys()));
      console.log('[CalendarModal] slotsForSelectedDate:', slotsForSelectedDate);
    }
  }, [selectedDate, selectedKey, slotsByDay, slotsForSelectedDate]);



  if (!isOpen) return null;

  // Calendrier du mois
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Lundi en premier
  const startDayOfWeek = monthStart.getDay(); // 0=dimanche
  const adjustedStartOffset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;

  const prevMonthDays: number[] = [];
  const prevMonthLastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 0).getDate();
  for (let i = adjustedStartOffset - 1; i >= 0; i--) prevMonthDays.push(prevMonthLastDay - i);

  const totalCellsSoFar = prevMonthDays.length + monthDays.length + 7;
  const remainingCells = Math.max(0, 42 - totalCellsSoFar);

  const tzLabel = getClientTimezone();

  return (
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
              onClick={() => setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1))}
              className="p-2 hover:bg-gray-100 rounded"
            >
              <ChevronLeft className="w-6 h-6 text-gray-600" />
            </button>
            <span className="text-lg font-semibold">{format(currentMonth, 'MMMM yyyy', { locale: fr })}</span>
            <button
              onClick={() => setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1))}
              className="p-2 hover:bg-gray-100 rounded"
            >
              <ChevronRight className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* Grille calendrier */}
          <div className="grid grid-cols-7 gap-2 mb-8">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, index) => (
              <div key={`day-${index}`} className="text-center text-sm font-semibold text-gray-600 py-1">
                {day}
              </div>
            ))}

            {prevMonthDays.map((day, i) => (
              <div
                key={`prev-${i}`}
                className="aspect-square flex items-center justify-center rounded-lg bg-gray-200 text-gray-500 text-sm"
              >
                {day}
              </div>
            ))}

            {monthDays.map((date) => {
              const disabled = isDateDisabled(date);
              const key = toLocalDateKey(date);
              const isToday = key === todayKey;
              const isSelected = selectedKey === key;

              let className = 'aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition';

              if (disabled) {
                className += ' bg-[#e8e8e8] text-gray-500 cursor-not-allowed opacity-60';
              } else if (isSelected) {
                className += ' bg-[#003366] text-white cursor-pointer hover:bg-[#002244]';
              } else {
                className += ' bg-[#4A90E2] text-white cursor-pointer hover:bg-[#357abd]';
              }
              
              if (isToday) {
                className += ' ring-2 ring-[#59c13a] ring-offset-2 ring-offset-white';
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

            {Array.from({ length: remainingCells }, (_, i) => (
              <div
                key={`next-${i}`}
                className="aspect-square flex items-center justify-center rounded-lg bg-gray-200 text-gray-500 text-sm"
              >
                {i + 1}
              </div>
            ))}
          </div>

          {/* Créneaux */}
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Créneaux disponibles</h3>
          <p className="text-sm text-gray-500 mb-4">Heure locale ({tzLabel})</p>

          {isFetching ? (
            <p className="text-center text-gray-500 py-4">Chargement…</p>
          ) : selectedDate ? (
            slotsForSelectedDate.length > 0 ? (
              <div className="grid grid-cols-3 gap-3 mb-6">
                {slotsForSelectedDate.map((slot) => (
                  <button
                    key={slot.id}
                    onClick={() => {
                      console.log("[CalendarModal] clicked slot:", slot);
                      console.log("[CalendarModal] setting selectedSlotId:", slot.id);
                      setSelectedSlotId(slot.id);
                    }}
                    className={`py-3 px-4 rounded-full font-medium transition border-2 ${
                      selectedSlotId === slot.id
                        ? 'bg-[#4A90E2] text-white border-[#4A90E2]'
                        : 'bg-white text-[#4A90E2] border-[#4A90E2] hover:bg-[#f0f8ff]'
                    }`}
                  >
                    {formatLocalTime(slot.startTime)}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-4">Aucun créneau disponible ce jour</p>
            )
          ) : (
            <p className="text-center text-gray-500 py-4">Veuillez d'abord sélectionner une date</p>
          )}

          {selectedDate && selectedSlot && (
            <div className="bg-gray-50 rounded-lg p-3 mb-6 text-sm text-gray-700">
              Vous avez sélectionné :{' '}
              <strong>{format(selectedDate, 'EEEE d MMMM yyyy', { locale: fr })}</strong> à{' '}
              <strong>{formatLocalTime(selectedSlot.startTime)}</strong>
            </div>
          )}

          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 py-3 px-6 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              Annuler
            </button>
            <button
              disabled={!selectedDate || !selectedSlotId}
              onClick={async () => {
                if (!selectedSlotId || !selectedDate || !selectedSlot) {
                  toast.error('Veuillez sélectionner une date et un créneau.');
                  return;
                }

                try {
                  const slotId = Number(selectedSlotId);
                  console.log("[CalendarModal] recheck slotId =", slotId);

                  if (!Number.isFinite(slotId)) {
                    toast.error("Créneau invalide. Réessaie.");
                    return;
                  }

                  console.log("[CalendarModal] utils.appointment.getSlotById =", utils.appointment.getSlotById);

                  const latest = await utils.appointment.getSlotById.fetch({ slotId });
                  console.log("[CalendarModal] latest =", latest);
                  
                  if (!latest) {
                    toast.error("Ce créneau n'existe plus. Merci d'en choisir un autre.");
                    await refetchSlots();
                    setSelectedSlotId(null);
                    return;
                  }
                  
                  const isAvailRaw = (latest as any).isAvailable;
                  const available = Number(isAvailRaw) === 1;

                  if (!available) {
                    toast.error("Ce créneau vient d'être réservé. Merci d'en choisir un autre.");
                    // refresh liste
                    await refetchSlots();
                    setSelectedSlotId(null);
                    return;
                  }

                  // ✅ Tout est OK, on peut procéder
                  if (onSlotSelected) {
                    onSlotSelected({ slotId: selectedSlotId, date: selectedDate, slot: selectedSlot });
                  }
                  // Fermer le modal avec un leger delai pour laisser le temps a React de mettre a jour l'etat
                  setTimeout(() => onClose(), 50);
                } catch (err: any) {
                  const code = err?.data?.code;
                  console.error("[CalendarModal] recheck error:", err?.message ?? err, "code:", code, err);
                  
                  if (code === 'NOT_FOUND') {
                    toast.error('Ce créneau n\'existe plus. Merci d\'en choisir un autre.');
                    await refetchSlots();
                    setSelectedSlotId(null);
                    return;
                  }
                  
                  toast.error('Une erreur est survenue. Veuillez réessayer.');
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
  );
}
