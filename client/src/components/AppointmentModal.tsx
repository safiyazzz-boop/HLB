import { useState } from "react";
import { X, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";

interface AppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointmentType: "exploratory" | "consultation";
  price: number;
  priceTTC: number;
  title: string;
  description: string;
}

export default function AppointmentModal({
  open,
  onOpenChange,
  appointmentType,
  price,
  priceTTC,
  title,
  description,
}: AppointmentModalProps) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    companyName: "",
    preferredDate: "",
    preferredTime: "",
    subject: "",
  });

  const registerMutation = trpc.appointment.register.useMutation();

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerMutation.mutateAsync({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        companyName: formData.companyName,
        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTime,
        subject: formData.subject,
        appointmentType,
      });
      onOpenChange(false);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        companyName: "",
        preferredDate: "",
        preferredTime: "",
        subject: "",
      });
    } catch (error) {
      console.error("Erreur lors de l'enregistrement:", error);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden relative">
        {/* Header bleu qui chevauche */}
        <div
          className="bg-[#004c85] px-8 py-6 flex items-center justify-between rounded-3xl absolute left-1/2 transform -translate-x-1/2 z-20"
          style={{
            top: "-35px",
            width: "calc(100% - 32px)",
          }}
        >
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <button
            onClick={() => onOpenChange(false)}
            className="text-white hover:text-gray-200 transition flex-shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Contenu blanc */}
        <div className="px-8 pb-8 pt-32">
          {/* Description */}
          <div className="mb-6">
            <h3 className="text-xl font-bold text-[#004c85] mb-3">{title}</h3>
            <p className="text-gray-700 text-sm leading-relaxed">{description}</p>
          </div>

          {/* Note orange */}
          <div className="bg-orange-50 border-l-4 border-orange-500 p-4 mb-6 rounded">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-700">
                <strong>À NOTER :</strong> Ce rendez-vous n'est pas un accompagnement, mais un temps de clarté et d'orientation.
              </p>
            </div>
          </div>

          {/* Section prix */}
          <div className="bg-[#0066a1] rounded-2xl px-6 py-5 mb-6 flex items-center justify-between">
            <div>
              <p className="text-white text-sm mb-1">Prix du rendez-vous</p>
              <p className="text-white text-4xl font-bold">{price}€ HT</p>
              <p className="text-blue-100 text-xs mt-2">TTC: {priceTTC}€ (TVA 8.5%)</p>
            </div>
            <CheckCircle className="w-12 h-12 text-white flex-shrink-0" />
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit}>
            <h4 className="text-lg font-bold text-[#004c85] mb-4">Vos informations</h4>

            {/* Grille 2 colonnes */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label htmlFor="firstName" className="text-sm font-semibold text-gray-900 mb-2 block">
                  Prénom *
                </Label>
                <Input
                  id="firstName"
                  name="firstName"
                  placeholder="Votre prénom"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                  className="border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <Label htmlFor="lastName" className="text-sm font-semibold text-gray-900 mb-2 block">
                  Nom *
                </Label>
                <Input
                  id="lastName"
                  name="lastName"
                  placeholder="Votre nom"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                  className="border-gray-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label htmlFor="email" className="text-sm font-semibold text-gray-900 mb-2 block">
                  Email *
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="votre@email.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-sm font-semibold text-gray-900 mb-2 block">
                  Téléphone *
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+33 6 XX XX XX XX"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  className="border-gray-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label htmlFor="companyName" className="text-sm font-semibold text-gray-900 mb-2 block">
                  Nom de l'entreprise *
                </Label>
                <Input
                  id="companyName"
                  name="companyName"
                  placeholder="Votre entreprise"
                  value={formData.companyName}
                  onChange={handleInputChange}
                  required
                  className="border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <Label htmlFor="preferredDate" className="text-sm font-semibold text-gray-900 mb-2 block">
                  Date préférée *
                </Label>
                <Input
                  id="preferredDate"
                  name="preferredDate"
                  type="date"
                  value={formData.preferredDate}
                  onChange={handleInputChange}
                  required
                  className="border-gray-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label htmlFor="preferredTime" className="text-sm font-semibold text-gray-900 mb-2 block">
                  Heure préférée *
                </Label>
                <Input
                  id="preferredTime"
                  name="preferredTime"
                  type="time"
                  value={formData.preferredTime}
                  onChange={handleInputChange}
                  required
                  className="border-gray-300 rounded-lg"
                />
              </div>
            </div>

            <div className="mb-6">
              <Label htmlFor="subject" className="text-sm font-semibold text-gray-900 mb-2 block">
                Sujet du rendez-vous *
              </Label>
              <textarea
                id="subject"
                name="subject"
                placeholder="Décrivez brièvement votre situation..."
                value={formData.subject}
                onChange={handleInputChange}
                required
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
              />
            </div>

            {/* Boutons */}
            <div className="flex gap-4">
              <Button
                type="button"
                onClick={() => onOpenChange(false)}
                variant="outline"
                className="flex-1 border-[#004c85] text-[#004c85] hover:bg-blue-50 rounded-full h-12 font-semibold"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={registerMutation.isPending}
                className="flex-1 bg-[#004c85] hover:bg-[#003d6b] text-white rounded-full h-12 font-semibold"
              >
                {registerMutation.isPending ? "Enregistrement..." : "Réserver le rendez-vous"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
