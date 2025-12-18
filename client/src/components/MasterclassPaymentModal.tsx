import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const VAT_RATE = 0.085; // 8.5%

interface MasterclassPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  masterclass: any;
}

export default function MasterclassPaymentModal({ open, onOpenChange, masterclass }: MasterclassPaymentModalProps) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    companyName: "",
    companyType: "",
  });

  const checkoutMutation = trpc.masterclass.createCheckoutSession.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error) => {
      toast.error("Erreur lors de la création de la session de paiement. Veuillez réessayer.");
      console.error(error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      toast.error("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    checkoutMutation.mutate({
      masterclassId: masterclass.id,
      ...formData,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl !p-0 !border-0">
        <div className="flex flex-col">
        <DialogHeader className="bg-[#379a00] px-6 py-4 rounded-t-lg">
          <DialogTitle className="text-white font-semibold">S'inscrire et payer</DialogTitle>
          <DialogDescription className="text-white/80">
            {masterclass.title} - {(masterclass.price / 100).toFixed(2)}€
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-white">
          <div className="grid grid-cols-2 gap-4">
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

          <div className="grid grid-cols-2 gap-4">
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

          <div className="grid grid-cols-2 gap-4">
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
                  <SelectItem value="SASU">SASU</SelectItem>
                  <SelectItem value="SAS">SAS</SelectItem>
                  <SelectItem value="Auto-entrepreneur">Auto-entrepreneur</SelectItem>
                  <SelectItem value="Autre">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">Prix HT</span>
              <span className="font-bold text-[#004c85]">{(masterclass.price / 100).toFixed(2)}€</span>
            </div>
            <div className="flex justify-between items-center mb-2 text-sm text-gray-600">
              <span>TVA (8.5%)</span>
              <span>{((masterclass.price / 100) * VAT_RATE).toFixed(2)}€</span>
            </div>
            <div className="border-t pt-2 flex justify-between items-center">
              <span className="font-bold">Total TTC</span>
              <span className="font-bold text-lg text-[#004c85]">{((masterclass.price / 100) * (1 + VAT_RATE)).toFixed(2)}€</span>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <strong>Important :</strong> Après le paiement, vous recevrez automatiquement par email le lien de connexion à la masterclass en visio (Teams).
            </p>
          </div>

          <div className="flex gap-4 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="bg-[#00c4ea] hover:bg-[#0087b2] text-white"
              disabled={checkoutMutation.isPending}
            >
              {checkoutMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Redirection vers le paiement...
                </>
              ) : (
                `Payer ${((masterclass.price / 100) * (1 + VAT_RATE)).toFixed(2)}€`
              )}
            </Button>
          </div>
        </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
