import { useState } from "react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/contexts/ToastContext";

interface CalendarModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CalendarModal({ open, onOpenChange }: CalendarModalProps) {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    subject: "",
  });
  const [step, setStep] = useState<"date" | "slot" | "form" | "confirm">("date");

  const { showToast } = useToast();

  const { data: availableSlots = [], isLoading: slotsLoading } =
    trpc.appointmentSlots.listAvailable.useQuery(
      { date: selectedDate },
      { enabled: selectedDate !== "" }
    );

  const bookMutation = trpc.appointmentSlots.book.useMutation();

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setStep("slot");
  };

  const handleSlotSelect = (slotId: number) => {
    setSelectedSlot(slotId);
    setStep("form");
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedSlot) {
      showToast("Veuillez sélectionner un créneau", "error");
      return;
    }

    try {
      showToast("Réservation en cours...", "loading");
      await bookMutation.mutateAsync({
        slotId: selectedSlot,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
      });

      showToast("Réservation confirmée !", "success");
      setStep("confirm");
      setTimeout(() => {
        onOpenChange(false);
        setStep("date");
        setSelectedDate("");
        setSelectedSlot(null);
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          subject: "",
        });
      }, 2000);
    } catch (error) {
      showToast("Erreur lors de la réservation", "error");
      console.error(error);
    }
  };

  const generateAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      dates.push(date.toISOString().split("T")[0]);
    }
    return dates;
  };

  const availableDates = generateAvailableDates();

  const parseTime = (datetimeStr: string): string => {
    try {
      const parts = datetimeStr.split(" ");
      if (parts.length >= 2) {
        const timeParts = parts[1].split(":");
        if (timeParts.length >= 2) {
          return `${timeParts[0]}:${timeParts[1]}`;
        }
      }
      return "N/A";
    } catch {
      return "N/A";
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Prendre un rendez-vous</h2>
          <button
            onClick={() => onOpenChange(false)}
            className="text-white hover:text-gray-200 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          {step === "date" && (
            <div>
              <h3 className="text-lg font-semibold mb-4 text-[#004c85]">
                Sélectionnez une date
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {availableDates.map((date) => {
                  const dateObj = new Date(date);
                  const dayOfWeek = dateObj.toLocaleDateString("fr-FR", {
                    weekday: "short",
                  });
                  const dayMonth = dateObj.toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "2-digit",
                  });

                  const fullDate = dateObj.toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  });

                  return (
                    <button
                      key={date}
                      onClick={() => handleDateSelect(date)}
                      className={`p-3 rounded-lg border-2 transition ${
                        selectedDate === date
                          ? "border-[#00c4ea] bg-blue-50"
                          : "border-gray-200 hover:border-[#00c4ea]"
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#004c85]">
                        {dayOfWeek}
                      </div>
                      <div className="text-xs text-gray-600">{fullDate}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === "slot" && (
            <div>
              <button
                onClick={() => setStep("date")}
                className="text-[#00c4ea] hover:text-[#004c85] mb-4 text-sm font-semibold"
              >
                ← Retour
              </button>
              <h3 className="text-lg font-semibold mb-4 text-[#004c85]">
                Créneaux disponibles pour {new Date(selectedDate + 'T00:00:00Z').toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
              </h3>

              {slotsLoading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin">⏳</div>
                  <p className="text-gray-600 mt-2">Chargement des créneaux...</p>
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">
                    Aucun créneau disponible pour cette date
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {availableSlots.map((slot) => {
                    const startTime = parseTime(slot.startTime);
                    const endTime = parseTime(slot.endTime);

                    return (
                      <button
                        key={slot.id}
                        onClick={() => handleSlotSelect(slot.id)}
                        className={`p-3 rounded-lg border-2 transition ${
                          selectedSlot === slot.id
                            ? "border-[#00c4ea] bg-blue-50"
                            : "border-gray-200 hover:border-[#00c4ea]"
                        }`}
                      >
                        <div className="text-sm font-semibold text-[#004c85]">
                          {startTime}
                        </div>
                        <div className="text-xs text-gray-600">
                          {startTime} - {endTime}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {step === "form" && (
            <form onSubmit={handleSubmit}>
              <button
                type="button"
                onClick={() => setStep("slot")}
                className="text-[#00c4ea] hover:text-[#004c85] mb-4 text-sm font-semibold"
              >
                ← Retour
              </button>
              <h3 className="text-lg font-semibold mb-4 text-[#004c85]">
                Vos informations
              </h3>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="firstName"
                    placeholder="Prénom"
                    value={formData.firstName}
                    onChange={handleFormChange}
                    required
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                  />
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Nom"
                    value={formData.lastName}
                    onChange={handleFormChange}
                    required
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                  />
                </div>

                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleFormChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                />

                <input
                  type="tel"
                  name="phone"
                  placeholder="Téléphone"
                  value={formData.phone}
                  onChange={handleFormChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                />

                <textarea
                  name="subject"
                  placeholder="Sujet de votre rendez-vous"
                  value={formData.subject}
                  onChange={handleFormChange}
                  required
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                />
              </div>

              <div className="mt-6 flex gap-3">
                <Button
                  type="button"
                  onClick={() => setStep("slot")}
                  variant="outline"
                  className="flex-1"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-[#00c4ea] hover:bg-[#0087b2] text-white"
                  disabled={bookMutation.isPending}
                >
                  {bookMutation.isPending ? "Réservation..." : "Confirmer"}
                </Button>
              </div>
            </form>
          )}

          {step === "confirm" && (
            <div className="text-center py-8">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="text-2xl font-bold text-[#004c85] mb-2">
                Rendez-vous confirmé !
              </h3>
              <p className="text-gray-600">
                Un email de confirmation a été envoyé à {formData.email}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
