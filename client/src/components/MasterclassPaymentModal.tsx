import { useState } from "react";
import { X, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";

interface MasterclassPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  masterclass: any;
}

export default function MasterclassPaymentModal({
  open,
  onOpenChange,
  masterclass,
}: MasterclassPaymentModalProps) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    companyName: "",
    companyType: "",
  });

  const registerMutation = trpc.masterclass.register.useMutation();

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerMutation.mutateAsync({
        masterclassId: masterclass.id,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        companyName: formData.companyName,
        companyType: formData.companyType,
      });
      onOpenChange(false);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        companyName: "",
        companyType: "",
      });
    } catch (error) {
      console.error("Erreur lors de l'enregistrement:", error);
    }
  };

  if (!open || !masterclass) return null;

  const priceHT = 49;
  const taxAmount = (priceHT * 8.5) / 100;
  const priceTTC = priceHT + taxAmount;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden relative flex flex-col">
        {/* Header bleu qui chevauche */}
        <div
          className="bg-[#004c85] px-8 py-6 flex items-center justify-between rounded-3xl absolute left-1/2 transform -translate-x-1/2 z-20"
          style={{
            top: "-35px",
            width: "calc(100% - 32px)",
          }}
        >
          <h2 className="text-2xl font-bold text-white">S'inscrire et payer</h2>
          <button
            onClick={() => onOpenChange(false)}
            className="text-white hover:text-gray-200 transition flex-shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Contenu blanc */}
        <div className="px-6 pb-6 pt-24 overflow-y-auto flex-1">
          {/* Description */}
          <div className="mb-4">
            <h3 className="text-xl font-bold text-[#004c85] mb-3">{masterclass.title}</h3>
            <p className="text-gray-700 text-sm leading-relaxed">{masterclass.description}</p>
          </div>

          {/* Section prix */}
          <div className="bg-[#0066a1] rounded-2xl px-5 py-4 mb-4 flex items-center justify-between">
            <div>
              <p className="text-white text-sm mb-1">Prix HT</p>
              <p className="text-white text-4xl font-bold">{priceHT}€</p>
              <p className="text-blue-100 text-xs mt-2">TVA (8.5%)</p>
              <p className="text-blue-100 text-xs">{taxAmount.toFixed(2)}€</p>
              <p className="text-white text-sm font-bold mt-2">Total TTC</p>
              <p className="text-white text-lg font-bold">{priceTTC.toFixed(2)}€</p>
            </div>
            <CheckCircle className="w-12 h-12 text-white flex-shrink-0" />
          </div>

          {/* Important note */}
          <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-4 rounded text-xs text-gray-700">
            <p>
              <strong>Important :</strong> Après le paiement, vous recevrez automatiquement par email le lien de connexion à la masterclass en visio (Teams).
            </p>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit}>
            <h4 className="text-base font-bold text-[#004c85] mb-3">Vos informations</h4>

            {/* Grille 2 colonnes */}
            <div className="grid grid-cols-2 gap-3 mb-3">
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

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <Label htmlFor="email" className="text-xs font-semibold text-gray-900 mb-1 block">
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

            <div className="grid grid-cols-2 gap-3 mb-4">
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
                <Label htmlFor="companyType" className="text-sm font-semibold text-gray-900 mb-2 block">
                  Type d'entreprise *
                </Label>
                <select
                  id="companyType"
                  name="companyType"
                  value={formData.companyType}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
                >
                  <option value="">Sélectionner</option>
                  <option value="SARL">SARL</option>
                  <option value="SASU">SASU</option>
                  <option value="EURL">EURL</option>
                  <option value="EI">Entreprise Individuelle</option>
                  <option value="Auto">Auto-entrepreneur</option>
                </select>
              </div>
            </div>

            {/* Boutons */}
            <div className="flex gap-3 mt-4">
              <Button
                type="button"
                onClick={() => onOpenChange(false)}
                variant="outline"
                className="flex-1 border-[#004c85] text-[#004c85] hover:bg-blue-50 rounded-full h-10 font-semibold text-sm"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={registerMutation.isPending}
                className="flex-1 bg-[#004c85] hover:bg-[#003d6b] text-white rounded-full h-10 font-semibold text-sm"
              >
                {registerMutation.isPending ? "Paiement..." : `Payer ${priceTTC.toFixed(2)}€`}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
