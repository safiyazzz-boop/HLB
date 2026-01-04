import React, { useState, useMemo, useEffect } from 'react';
import { X } from 'lucide-react';
import { Calendar } from './Calendar';
import { trpc } from '../lib/trpc';
import { useToast } from '../contexts/ToastContext';

interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBookingComplete?: (data: { date: Date; time: string; email: string }) => void;
  title?: string;
  subtitle?: string;
}

// Define available days of the week (0 = Monday, 6 = Sunday)
const AVAILABLE_DAYS = [0, 1, 3, 4]; // Monday, Tuesday, Thursday, Friday

const COMPANY_TYPES = [
  { value: 'EI', label: 'Entreprise Individuelle' },
  { value: 'EURL', label: 'EURL' },
  { value: 'SARL', label: 'SARL' },
  { value: 'SASU', label: 'SASU' },
  { value: 'SAS', label: 'SAS' },
  { value: 'Autre', label: 'Autre' },
];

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

export const BookingModal: React.FC<BookingModalProps> = ({
  open,
  onOpenChange,
  onBookingComplete,
  title = 'Réservez votre rendez-vous',
  subtitle = 'Sélectionnez une date',
}) => {
  const { showToast } = useToast();
  const utils = trpc.useUtils();
  
  // États pour la soumission et les messages (déclarés en premier)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<null | { message: string }>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [step, setStep] = useState<'calendar' | 'form'>('calendar');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<any>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    companyType: '',
    subject: '',
  });

  const bookSlotMutation = trpc.appointment.bookSlot.useMutation({
    onSuccess: async () => {
      // Invalider avec les mêmes paramètres pour matcher exactement les queries
      const today = new Date();
      const thirtyDaysFromNow = new Date(today);
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      
      const from = today.toISOString();
      const to = thirtyDaysFromNow.toISOString();
      
      // Invalider getSlotsInRange avec les parametres exacts
      await utils.appointment.getSlotsInRange.invalidate({ from, to });
      // Optionnel mais radical : refetch immediatement
      await utils.appointment.getSlotsInRange.refetch({ from, to });
      
      // Invalider aussi les autres queries
      await utils.appointment.getAvailableSlots.invalidate();
      await utils.appointment.getWeekSlots.invalidate();
    },
  });

  // Query pour vérifier si un slot est toujours dispo (anti-stale)
  // ✅ Disabled pendant la transition vers le formulaire pour éviter les refetch intempestifs
  const slotQuery = trpc.appointment.getSlotById.useQuery(
    { slotId: selectedSlotId! },
    {
      enabled: open && !!selectedSlotId && step === 'calendar',  // ✅ Désactivé pendant le formulaire
      refetchOnMount: 'always',
      staleTime: 0,
    }
  );

  // Effet anti-stale : si le slot sélectionné n'est plus dispo, afficher un message
  // ✅ IMPORTANT : ne se déclenche que sur l'étape calendrier
  useEffect(() => {
    if (!open || !selectedSlotId || step !== 'calendar') return;
    if (isSubmitting) return;          // ✅ IMPORTANT : ne pas fermer pendant la soumission
    if (!slotQuery.isFetched) return;

    // slot inexistant ou déjà pris
    if (!slotQuery.data || slotQuery.data.isAvailable !== 1) {
      setErrorMsg("Ce créneau n'est plus disponible. Merci d'en choisir un autre.");
      // ⚠️ au lieu de fermer brutalement, on laisse l'utilisateur voir le message
      // et on propose "Retour au calendrier"
    }
  }, [open, selectedSlotId, slotQuery.isFetched, slotQuery.data, isSubmitting, step]);
  
  // Debug logging
  useEffect(() => {
    console.log('[BookingModal] mounted');
    return () => console.log('[BookingModal] unmounted');
  }, []);
  
  useEffect(() => {
    console.log('[BookingModal] open changed to:', open, 'step:', step);
  }, [open]);
  
  useEffect(() => {
    console.log('[BookingModal] step changed to:', step);
  }, [step]);

  // Track if this is the first time the modal opens
  const firstOpenRef = React.useRef(true);
  
  // Reset step and form ONLY when modal opens for the first time
  useEffect(() => {
    if (open && firstOpenRef.current) {
      firstOpenRef.current = false;
      setStep('calendar');
      setSelectedDate(null);
      setSelectedSlot(null);
    } else if (!open) {
      // Reset the ref when modal closes so it can reset again on next open
      firstOpenRef.current = true;
    }
  }, [open]);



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

  // Fetch slots for selected date
  const formatDateForAPI = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const slotsQuery = trpc.appointment.getAvailableSlots.useQuery(
    selectedDate ? { date: formatDateForAPI(selectedDate) } : { date: formatDateForAPI(new Date()) },
    { enabled: !!selectedDate }
  );

  const availableSlots = slotsQuery.data ?? [];
  const isLoadingSlots = slotsQuery.isLoading || slotsQuery.isFetching;

  // Option 1: Pass slot object directly to the handler
  const handleSlotSelect = (slot: any) => {
    console.log('[BookingModal] handleSlotSelect called with slot:', slot);
    setSelectedSlot(slot);
    setSelectedSlotId(slot.id); // Trigger anti-stale check
    setStep('form');
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedSlot) {
      setErrorMsg('Veuillez sélectionner un créneau');
      return;
    }

    // Validate form
    if (!formData.firstName || !formData.lastName || !formData.email) {
      setErrorMsg('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const result = await bookSlotMutation.mutateAsync({
        slotId: selectedSlot.id,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || undefined,
        companyType: formData.companyType || undefined,
        subject: formData.subject || undefined,
        clientTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });

      setSuccess({
        message:
          "Pré-réservation confirmée ✅ Vous allez recevoir un email avec le lien de paiement pour confirmer.",
      });

      // ✅ invalider le calendrier pour que le slot disparaisse
      await utils.appointment.getSlotsInRange.invalidate();
      await utils.appointment.getAvailableSlots.invalidate();
      await utils.appointment.getWeekSlots.invalidate();

      // Call the callback if provided
      if (onBookingComplete && selectedDate && selectedSlot) {
        onBookingComplete({
          date: selectedDate,
          time: formatLocalTime(selectedSlot.startTime),
          email: formData.email,
        });
      }
      
      // ✅ fermer après 1.5s (ou laisser un bouton "Fermer")
      setTimeout(() => {
        onOpenChange(false);
      }, 1500);
    } catch (error: any) {
      console.error('Error booking slot:', error);
      const errorMessage = error?.data?.code === 'CONFLICT' 
        ? error.message 
        : error.message || 'Erreur lors de la réservation';
      setErrorMsg(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    console.log('[BookingModal] handleClose called', new Error().stack);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      companyType: '',
      subject: '',
    });
    setSelectedDate(null);
    setSelectedSlot(null);
    setStep('calendar');
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onMouseDown={(e) => {
        // Fermer seulement si on clique l'overlay, pas le contenu
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white shadow-xl max-h-[90vh] overflow-y-auto"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1e4b80] to-[#2d5fa3] text-white p-6 rounded-t-2xl flex items-center justify-between sticky top-0">
          <h2 className="text-xl font-bold">
            {step === 'calendar' ? title : 'Vos informations'}
          </h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-[#1e4b80]/80 rounded-lg transition-colors"
            aria-label="Fermer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 'calendar' ? (
            // Calendar Step
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  {subtitle}
                </h3>
                <Calendar
                  onDateSelect={(date) => {
                    setSelectedDate(date);
                  }}
                  selectedDate={selectedDate}
                  availableDates={availableDates}
                  minDate={new Date()}
                />
              </div>

              {/* Time Slots Section - Option 1: Render directly from availableSlots */}
              {selectedDate && (
                <div className="w-full">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Créneaux disponibles
                  </h3>
                  <p className="text-sm text-gray-500 mb-4">
                    Heure locale ({getClientTimezone()})
                  </p>
                  
                  {isLoadingSlots ? (
                    <div className="text-center py-4 text-gray-600">
                      Chargement des créneaux...
                    </div>
                  ) : availableSlots.length === 0 ? (
                    <div className="text-center py-4 text-gray-600">
                      Aucun créneau disponible pour cette date
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-3">
                      {availableSlots.map((slot: any) => (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => handleSlotSelect(slot)}
                          className={`
                            px-4 py-2 rounded-lg font-medium text-sm transition-all
                            ${
                              selectedSlot?.id === slot.id
                                ? 'bg-[#1e4b80] text-white shadow-md ring-2 ring-[#1e4b80]/30'
                                : 'bg-[#f0f7ff] text-gray-800 hover:bg-[#e0eef9] cursor-pointer border border-[#1e4b80]/20'
                            }
                          `}
                        >
                          {formatLocalTime(slot.startTime)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Selected Info */}
              {selectedDate && selectedSlot && (
                <div className="bg-[#f0f7ff] p-4 rounded-lg border border-[#1e4b80]/20">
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
                    {formatLocalTime(selectedSlot.startTime)}
                  </p>
                </div>
              )}

              {/* Continue Button */}
              {selectedDate && selectedSlot && (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlot(null);
                      setSelectedDate(null);
                    }}
                    className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 font-semibold rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log('[BookingModal] Continuer button clicked, setting step to form');
                      setStep('form');
                    }}
                    className="flex-1 px-4 py-2 bg-[#1e4b80] text-white font-semibold rounded-lg hover:bg-[#153a5f] transition-colors"
                  >
                    Continuer
                  </button>
                </div>
              )}
            </div>
          ) : (
            // Form Step
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Error Message */}
              {errorMsg && (
                <div className="rounded-md bg-red-50 text-red-700 p-3 text-sm">
                  {errorMsg}
                  <div className="mt-2">
                    <button type="button" className="underline" onClick={() => {
                      setErrorMsg(null);
                      setStep('calendar');
                    }}>
                      Retour au calendrier
                    </button>
                  </div>
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="rounded-md bg-green-50 text-green-700 p-3 text-sm">
                  {success.message}
                </div>
              )}

              <div className="bg-[#f0f7ff] p-4 rounded-lg border border-[#1e4b80]/20 mb-6">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Créneau sélectionné :</span> {' '}
                  {selectedDate?.toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}{' '}
                  à {selectedSlot && formatLocalTime(selectedSlot.startTime)}
                </p>
              </div>

              {/* First Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prénom <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleFormChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="Votre prénom"
                />
              </div>

              {/* Last Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleFormChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="Votre nom"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleFormChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="votre.email@exemple.com"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Téléphone
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleFormChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="+33 6 XX XX XX XX"
                />
              </div>

              {/* Company Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type d'entreprise
                </label>
                <select
                  name="companyType"
                  value={formData.companyType}
                  onChange={handleFormChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                >
                  <option value="">Sélectionnez un type</option>
                  {COMPANY_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sujet de votre demande
                </label>
                <textarea
                  name="subject"
                  value={formData.subject}
                  onChange={handleFormChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
                  placeholder="Décrivez brièvement votre demande..."
                />
              </div>

              {/* Footer */}
              <div className="bg-gray-50 -mx-6 -mb-6 px-6 py-4 flex gap-3 rounded-b-2xl border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setStep('calendar')}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 font-semibold rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !!errorMsg}
                  className={`
                    flex-1 px-4 py-2 font-semibold rounded-lg transition-colors
                    ${
                      isSubmitting || errorMsg
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-[#1e4b80] text-white hover:bg-[#153a5f] cursor-pointer'
                    }
                  `}
                >
                  {isSubmitting ? 'Traitement...' : 'Confirmer la pré-réservation'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
