import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import BaseModal from "./BaseModal";

interface MasterclassModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function MasterclassModal({ open, onOpenChange }: MasterclassModalProps) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const registerMutation = trpc.masterclass.register.useMutation({
    onSuccess: () => {
      toast.success("Inscription confirmée ! Vous recevrez les détails par email.");
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
      });
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error("Erreur lors de l'inscription. Veuillez réessayer.");
      console.error(error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      toast.error("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    registerMutation.mutate(formData);
  };

  return (
    <BaseModal
      open={open}
      onOpenChange={onOpenChange}
      title="Rejoindre la Masterclass"
      headerColor="blue"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title and Description */}
        <div>
          <h3 className="text-2xl font-bold text-[#004c85] mb-4">
            Masterclass Gratuite
          </h3>
          <p className="text-gray-700 mb-4">
            Rejoignez notre masterclass exclusive pour découvrir les stratégies avancées de gestion d'entreprise. Accès gratuit, places limitées.
          </p>

          {/* Note Box */}
          <div className="bg-orange-50 border-l-4 border-[#fc8200] p-4 mb-6">
            <p className="text-gray-700">
              <strong>À NOTER :</strong> La masterclass se déroulera en ligne. Un lien de connexion vous sera envoyé par email.
            </p>
          </div>
        </div>

        {/* Price Section */}
        <div className="bg-[#004c85] text-white rounded-lg p-6 flex items-center justify-between">
          <div>
            <p className="text-sm mb-1">Accès à la masterclass</p>
            <p className="text-4xl font-bold">Gratuit</p>
            <p className="text-sm mt-2">Places limitées</p>
          </div>
          <div className="text-6xl opacity-30">✓</div>
        </div>

        {/* Form Section */}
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
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending ? "Inscription en cours..." : "S'inscrire à la masterclass"}
          </Button>
        </div>
      </form>
    </BaseModal>
  );
}
