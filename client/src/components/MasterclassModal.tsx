import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface MasterclassModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MASTERCLASS_OPTIONS = [
  "Optimisation Fiscale pour Entrepreneurs",
  "Financement et Levée de Fonds",
];

export default function MasterclassModal({ open, onOpenChange }: MasterclassModalProps) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    masterclassTitle: "",
    masterclassDate: "",
    companyName: "",
    companyType: "",
    message: "",
  });

  const registerMutation = trpc.masterclass.register.useMutation({
    onSuccess: () => {
      toast.success("Inscription réussie ! Nous vous contacterons bientôt.");
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        masterclassTitle: "",
        masterclassDate: "",
        companyName: "",
        companyType: "",
        message: "",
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
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.masterclassTitle) {
      toast.error("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    registerMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl !p-0 !border-0">
        <div className="flex flex-col">
        <DialogHeader className="bg-[#379a00] px-6 py-4 rounded-t-lg">
          <DialogTitle className="text-white font-semibold">S'inscrire à une masterclass</DialogTitle>
          <DialogDescription className="text-white/80">
            Remplissez le formulaire ci-dessous pour vous inscrire à l'une de nos masterclass.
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Masterclass *</label>
              <Select value={formData.masterclassTitle} onValueChange={(value) => setFormData({ ...formData, masterclassTitle: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une masterclass" />
                </SelectTrigger>
                <SelectContent>
                  {MASTERCLASS_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date préférée</label>
              <Input
                type="date"
                value={formData.masterclassDate}
                onChange={(e) => setFormData({ ...formData, masterclassDate: e.target.value })}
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
                  <SelectItem value="EIRL">EIRL</SelectItem>
                  <SelectItem value="Auto-entrepreneur">Auto-entrepreneur</SelectItem>
                  <SelectItem value="Autre">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Message (optionnel)</label>
            <Textarea
              placeholder="Parlez-nous de votre situation..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              rows={4}
            />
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
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? "Inscription en cours..." : "S'inscrire"}
            </Button>
          </div>
        </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
