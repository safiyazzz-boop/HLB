import { X } from 'lucide-react';
import { trpc } from '../lib/trpc';
import { useToast } from '../contexts/ToastContext';
import { useState, useEffect } from 'react';

interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slotId?: number | null;
  onBackToCalendar?: () => void;
  onBookingComplete?: (data: { date: Date; time: string; email: string }) => void;
  title?: string;
  subtitle?: string;
}

const COMPANY_TYPES = [
  { value: 'EI', label: 'Entreprise Individuelle' },
  { value: 'EURL', label: 'EURL' },
  { value: 'SARL', label: 'SARL' },
  { value: 'SASU', label: 'SASU' },
  { value: 'SAS', label: 'SAS' },
  { value: 'Autre', label: 'Autre' },
];

function parseMysqlUtc(mysqlUtc: string): Date {
  return new Date(mysqlUtc.replace(' ', 'T') + 'Z');
}

// Format time in client's local timezone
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

// Format date in French
function formatDateFrench(mysqlUtc: string): string {
  const d = parseMysqlUtc(mysqlUtc);
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
}

export const BookingModal: React.FC<BookingModalProps> = ({
  open,
  onOpenChange,
  slotId,
  onBackToCalendar,
  onBookingComplete,
  title = 'Réservez votre rendez-vous',
  subtitle = 'Sélectionnez une date',
}) => {
  const { showToast } = useToast();
  const utils = trpc.useUtils();
  
  // États pour la soumission et les messages
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<null | { message: string }>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
      // ✅ invalidations simples (pas de paramètres fragiles)
      await utils.appointment.getSlotsInRange.invalidate();
      await utils.appointment.getAvailableSlots.invalidate();
      await utils.appointment.getWeekSlots.invalidate();
      await utils.appointment.getSlotById.invalidate();
    },
  });

  // Query pour vérifier si un slot est toujours dispo (anti-stale)
  const slotQuery = trpc.appointment.getSlotById.useQuery(
    { slotId: slotId! },
    {
      enabled: open && !!slotId,
      refetchOnMount: 'always',
      staleTime: 0,
    }
  );

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    setSuccess(null);
    setIsSubmitting(false);
  }, [open, slotId]);

  // si slot déjà indispo dès l'ouverture
  useEffect(() => {
    if (!open || !slotId) return;
    if (!slotQuery.isFetched) return;

    const available = slotQuery.data && Number((slotQuery.data as any).isAvailable) === 1;
    if (!available) {
      setErrorMsg("Ce créneau n'est plus disponible. Merci d'en choisir un autre.");
    }
  }, [open, slotId, slotQuery.isFetched, slotQuery.data]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!slotId) {
      setErrorMsg('Veuillez sélectionner un créneau');
      return;
    }

    // Champs obligatoires
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.subject) {
      setErrorMsg('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      // ✅ revalidation juste avant submit (anti-stale "vraie")
      const latest = await slotQuery.refetch();
      const latestData = latest.data;
      const stillAvailable = latestData && Number((latestData as any).isAvailable) === 1;

      if (!stillAvailable) {
        setErrorMsg("Ce créneau n'est plus disponible. Merci d'en choisir un autre.");
        return;
      }

      await bookSlotMutation.mutateAsync({
        slotId,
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

      showToast('Pré-réservation confirmée ✅', 'success');

      // callback si besoin
      if (onBookingComplete && latestData) {
        const slotDate = parseMysqlUtc((latestData as any).startTime);
        onBookingComplete({
          date: slotDate,
          time: formatLocalTime((latestData as any).startTime),
          email: formData.email,
        });
      }

      // ✅ fermer après 1.5s
      setTimeout(() => onOpenChange(false), 1500);
    } catch (error: any) {
      const isConflict = error?.data?.code === 'CONFLICT';
      const msg =
        isConflict
          ? "Ce créneau vient d'être réservé par quelqu'un d'autre. Merci d'en choisir un autre."
          : error?.message || 'Erreur lors de la réservation';

      setErrorMsg(msg);

      if (isConflict) {
        // ✅ retour auto au calendrier après 1s
        setTimeout(() => {
          onOpenChange(false);
          onBackToCalendar?.();
        }, 1000);
        return;
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      companyType: '',
      subject: '',
    });
    onOpenChange(false);
  };

  if (!open) return null;

  // Si pas de slotId, afficher un message
  if (!slotId) {
    return (
      <div
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <div
          className="w-full max-w-md rounded-2xl bg-white shadow-xl p-6"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Réservation</h2>
            <button
              onClick={handleClose}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Fermer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <p className="text-gray-600 mb-6">Veuillez choisir un créneau dans le calendrier.</p>
          <button
            onClick={handleClose}
            className="w-full px-4 py-2 bg-gray-300 text-gray-800 font-semibold rounded-lg hover:bg-gray-400 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    );
  }

  const slot = slotQuery.data;
  const isSlotUnavailable = !slot || Number((slot as any).isAvailable) !== 1;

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
          <h2 className="text-xl font-bold">Vos informations</h2>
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
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="rounded-md bg-red-50 text-red-700 p-3 text-sm">
                {errorMsg}
                <div className="mt-2">
                  <button type="button" className="underline font-semibold" onClick={onBackToCalendar}>
                    Retour au calendrier
                  </button>
                </div>
              </div>
            )}

            {success && (
              <div className="rounded-md bg-green-50 text-green-700 p-3 text-sm">{success.message}</div>
            )}

            {/* Success Message */}
            {success && (
              <div className="rounded-md bg-green-50 text-green-700 p-3 text-sm">
                {success.message}
              </div>
            )}

            {/* Slot Info */}
            {slot && !isSlotUnavailable && (
              <div className="bg-[#f0f7ff] p-4 rounded-lg border border-[#1e4b80]/20 mb-6">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Créneau sélectionné :</span> {' '}
                  {formatDateFrench(slot.startTime)}{' '}
                  à {formatLocalTime(slot.startTime)}
                </p>
              </div>
            )}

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
                disabled={isSlotUnavailable}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:bg-gray-100 disabled:cursor-not-allowed"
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
                disabled={isSlotUnavailable}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:bg-gray-100 disabled:cursor-not-allowed"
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
                disabled={isSlotUnavailable}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:bg-gray-100 disabled:cursor-not-allowed"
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
                disabled={isSlotUnavailable}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:bg-gray-100 disabled:cursor-not-allowed"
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
                disabled={isSlotUnavailable}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">Sélectionnez un type</option>
                {COMPANY_TYPES.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            {/* ✅ Sujet obligatoire */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sujet de votre demande <span className="text-red-500">*</span>
              </label>
              <textarea
                name="subject"
                value={formData.subject}
                onChange={handleFormChange}
                disabled={isSlotUnavailable}
                required
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="Décrivez brièvement votre demande..."
              />
            </div>

            {/* Footer */}
            <div className="bg-gray-50 -mx-6 -mb-6 px-6 py-4 flex gap-3 rounded-b-2xl border-t border-gray-200">
              <button
                type="button"
                onClick={onBackToCalendar || handleClose}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 font-semibold rounded-lg hover:bg-gray-400 transition-colors"
              >
                Retour
              </button>
              <button
                type="submit"
                disabled={isSubmitting || isSlotUnavailable}
                className={`flex-1 px-4 py-2 font-semibold rounded-lg transition-colors ${
                  isSubmitting || isSlotUnavailable
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-[#1e4b80] text-white hover:bg-[#153a5f] cursor-pointer'
                }`}
              >
                {isSubmitting ? 'Traitement...' : 'Confirmer la pré-réservation'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
