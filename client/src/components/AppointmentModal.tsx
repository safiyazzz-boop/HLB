import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { X } from "lucide-react";

interface AppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const APPOINTMENT_SUBJECTS = [
  "Optimisation fiscale",
  "Financement privé",
  "Levée de fonds",
  "Conseil général",
  "Autre",
];

export default function AppointmentModal({ open, onOpenChange }: AppointmentModalProps) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    companyName: "",
    companyType: "",
    preferredDate: "",
    preferredTime: "",
    subject: "",
    message: "",
  });

  const bookMutation = trpc.appointment.book.useMutation({
    onSuccess: () => {
      toast.success("Rendez-vous demandé ! Nous vous contacterons bientôt pour confirmer.");
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        companyName: "",
        companyType: "",
        preferredDate: "",
        preferredTime: "",
        subject: "",
        message: "",
      });
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error("Erreur lors de la demande. Veuillez réessayer.");
      console.error(error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.subject) {
      toast.error("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    bookMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl !p-0 !border-0 rounded-2xl overflow-hidden">
        <div className="flex flex-col max-h-[90vh] overflow-y-auto">
          {/* Blue Header */}
          <div className="bg-[#004c85] text-white px-8 py-6 flex items-center justify-between flex-shrink-0">
            <h2 className="text-2xl font-bold">Rendez-vous Exploratoire</h2>
            <button
              onClick={() => onOpenChange(false)}
              className="text-white hover:text-gray-200 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-8 bg-white space-y-6">
            {/* Title and Description */}
            <div>
              <h3 className="text-2xl font-bold text-[#004c85] mb-4">
                Rendez-vous exploratoire (20 min)
              </h3>
              <p className="text-gray-700 mb-4">
                Un échange structuré pour faire le point sur votre situation, identifier les leviers prioritaires (statut, rémunération, trésorerie, financement) et déterminer les prochaines étapes pertinentes.
              </p>
              
              {/* Note Box */}
              <div className="bg-gray-50 border-l-4 border-[#fc8200] p-4 mb-6">
                <p className="text-gray-700">
                  <strong>À NOTER :</strong> Ce rendez-vous n'est pas un accompagnement, mais un temps de clarté et d'orientation.
                </p>
              </div>
            </div>

            {/* Price Section */}
            <div className="bg-[#004c85] text-white rounded-lg p-6 flex items-center justify-between">
              <div>
                <p className="text-sm mb-1">Prix du rendez-vous</p>
                <p className="text-4xl font-bold">39€ HT</p>
                <p className="text-sm mt-2">TTC: 42.31€ (TVA 8.5%)</p>
              </div>
              <div className="text-6xl opacity-30">✓</div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h4 className="text-lg font-bold text-[#004c85] mb-4">Vos informations</h4>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Prénom *</label>
                    <Input
                      type="text"
                      placeholder="Votre prénom"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
                    <Input
                      type="text"
                      placeholder="Votre nom"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                    <Input
                      type="email"
                      placeholder="votre@email.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone *</label>
                    <Input
                      type="tel"
                      placeholder="+33 6 XX XX XX XX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nom de l'entreprise</label>
                    <Input
                      type="text"
                      placeholder="Votre entreprise"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Type d'entreprise</label>
                    <Select value={formData.companyType} onValueChange={(value) => setFormData({ ...formData, companyType: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Entreprise Individuelle">Entreprise Individuelle</SelectItem>
                        <SelectItem value="EURL">EURL</SelectItem>
                        <SelectItem value="SARL">SARL</SelectItem>
                        <SelectItem value="EIRL">EIRL</SelectItem>
                        <SelectItem value="Auto-entrepreneur">Auto-entrepreneur</SelectItem>
                        <SelectItem value="Autre">Autre</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date préférée</label>
                    <Input
                      type="date"
                      value={formData.preferredDate}
                      onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Heure préférée</label>
                    <Input
                      type="time"
                      value={formData.preferredTime}
                      onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sujet du rendez-vous *</label>
                  <Select value={formData.subject} onValueChange={(value) => setFormData({ ...formData, subject: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choisir un sujet" />
                    </SelectTrigger>
                    <SelectContent>
                      {APPOINTMENT_SUBJECTS.map((subject) => (
                        <SelectItem key={subject} value={subject}>
                          {subject}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Message (optionnel)</label>
                  <Textarea
                    placeholder="Décrivez votre situation et vos objectifs..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={4}
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 justify-end pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  className="bg-[#004c85] hover:bg-[#0087b2] text-white"
                  disabled={bookMutation.isPending}
                >
                  {bookMutation.isPending ? "Demande en cours..." : "Réserver le rendez-vous"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
