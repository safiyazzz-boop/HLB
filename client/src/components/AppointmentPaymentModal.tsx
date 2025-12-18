import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useRef } from "react";
import { AlertCircle, CheckCircle } from "lucide-react";

interface AppointmentPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const APPOINTMENT_PRICE = 39; // €HT
const VAT_RATE = 0.085; // 8.5%

export default function AppointmentPaymentModal({ open, onOpenChange }: AppointmentPaymentModalProps) {
  const [step, setStep] = useState<"form" | "calendly" | "payment">("form");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const calendlyListenerRef = useRef<((event: MessageEvent) => void) | null>(null);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (!open) {
      setStep("form");
      setFormData({ firstName: "", lastName: "", email: "", phone: "" });
      setSelectedSlot(null);
      // Clean up event listener
      if (calendlyListenerRef.current) {
        window.removeEventListener('message', calendlyListenerRef.current);
      }
    }
  }, [open]);

  // Set up Calendly event listener when step changes to calendly
  useEffect(() => {
    if (step === "calendly") {
      const handleCalendlyEvent = (event: MessageEvent) => {
        if (event.data && event.data.event && typeof event.data.event === 'string') {
          if (event.data.event.indexOf('calendly') === 0) {
            if (event.data.event === 'calendly.event_scheduled') {
              setSelectedSlot(JSON.stringify(event.data));
              // Delay to ensure Calendly finishes its processing
              setTimeout(() => {
                setStep('payment');
              }, 500);
            }
          }
        }
      };
      
      calendlyListenerRef.current = handleCalendlyEvent;
      window.addEventListener('message', handleCalendlyEvent);
      
      return () => {
        window.removeEventListener('message', handleCalendlyEvent);
      };
    }
  }, [step]);

  const handleContinueToCalendly = () => {
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      alert("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    setStep("calendly");
  };

  // Auto-trigger payment when step changes to payment
  useEffect(() => {
    if (step === "payment" && selectedSlot && !isProcessing) {
      handlePayment();
    }
  }, [step, selectedSlot, isProcessing]);

  const handlePayment = async () => {
    setIsProcessing(true);
    try {
      // Create a Stripe checkout session
      const response = await fetch("/api/trpc/appointment.createCheckout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          amount: Math.round(APPOINTMENT_PRICE * (1 + VAT_RATE) * 100), // Stripe expects cents
          calendlySlot: selectedSlot,
        }),
      });

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("Erreur lors de la création de la session de paiement.");
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert("Erreur lors du paiement. Veuillez réessayer.");
    } finally {
      setIsProcessing(false);
    }
  };

  const totalTTC = (APPOINTMENT_PRICE * (1 + VAT_RATE)).toFixed(2);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        {step === "form" ? (
          <>
            <DialogHeader className="bg-[#379a00] px-6 py-4 rounded-t-xl">
          <DialogTitle className="text-white font-semibold">Rendez-vous Exploratoire</DialogTitle>
              <DialogDescription className="text-white/80">
                Découvrez comment nous pouvons vous aider à optimiser votre situation
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Description Section */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-bold text-[#004c85] mb-4 text-lg">Rendez-vous exploratoire (20 min)</h3>
                <p className="text-gray-700 mb-4">
                  Un échange structuré pour faire le point sur votre situation, identifier les leviers prioritaires (statut, rémunération, trésorerie, financement) et déterminer les prochaines étapes pertinentes.
                </p>
                <div className="bg-white border-l-4 border-[#fc8200] p-4 rounded">
                  <p className="text-sm text-gray-600 font-medium">
                    <strong>À NOTER :</strong> Ce rendez-vous n'est pas un accompagnement, mais un temps de clarté et d'orientation.
                  </p>
                </div>
              </div>

              {/* Price Section */}
              <div className="bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Prix du rendez-vous</p>
                    <p className="text-3xl font-bold">{APPOINTMENT_PRICE}€ HT</p>
                    <p className="text-sm opacity-75 mt-1">TTC: {totalTTC}€ (TVA 8.5%)</p>
                  </div>
                  <CheckCircle className="w-12 h-12 opacity-80" />
                </div>
              </div>

              {/* Contact Form */}
              <div className="space-y-4">
                <h4 className="font-bold text-[#004c85]">Vos informations</h4>
                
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
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Annuler
                </Button>
                <Button
                  type="button"
                  className="bg-[#fc8200] hover:bg-[#fdb800] text-white"
                  onClick={handleContinueToCalendly}
                >
                  Continuer vers la réservation
                </Button>
              </div>
            </div>
          </>
        ) : step === "calendly" ? (
          <>
            <DialogHeader className="bg-[#379a00] px-6 py-4 rounded-t-xl">
          <DialogTitle className="text-white font-semibold">Choisir un créneau</DialogTitle>
              <DialogDescription className="text-white/80">
                Sélectionnez un créneau disponible pour votre rendez-vous
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Calendly Embed */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <iframe
                  src={`https://calendly.com/samanthapl/rdv-exploratoire-high-level-business?embed_domain=highlevel.business&embed_type=Inline&name=${encodeURIComponent(`${formData.firstName} ${formData.lastName}`)}&email=${encodeURIComponent(formData.email)}`}
                  width="100%"
                  height="600"
                  frameBorder="0"
                  title="Calendly Appointment Booking"
                  style={{ borderRadius: "8px" }}
                  allow="payment"
                ></iframe>
              </div>

              {/* Info */}
              <div className="flex gap-3 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700">
                  Après avoir sélectionné un créneau, vous serez automatiquement redirigé vers le paiement de {totalTTC}€ TTC.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep("form")}
                >
                  Retour
                </Button>
              </div>
            </div>
          </>
        ) : (
          <>
            <DialogHeader className="bg-[#379a00] px-6 py-4 rounded-t-xl">
          <DialogTitle className="text-white font-semibold">Paiement Sécurisé</DialogTitle>
              <DialogDescription className="text-white/80">
                Finalisez votre paiement pour confirmer votre rendez-vous
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Summary */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-gray-600">Rendez-vous exploratoire (20 min)</span>
                  <span className="font-bold text-[#004c85]">{APPOINTMENT_PRICE}€ HT</span>
                </div>
                <div className="flex justify-between items-center mb-3 text-sm text-gray-600">
                  <span>TVA (8.5%)</span>
                  <span>{(APPOINTMENT_PRICE * VAT_RATE).toFixed(2)}€</span>
                </div>
                <div className="border-t pt-3 flex justify-between items-center">
                  <span className="font-bold">Total TTC</span>
                  <span className="font-bold text-lg text-[#004c85]">{totalTTC}€</span>
                </div>
              </div>

              {/* Info */}
              <div className="flex gap-3 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700">
                  Vous allez être redirigé vers Stripe pour effectuer le paiement de manière sécurisée. Un email de confirmation avec le lien Teams et le fichier calendrier vous sera envoyé à <strong>{formData.email}</strong>.
                </p>
              </div>

              {/* Loading State */}
              {isProcessing && (
                <div className="flex gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-green-600 border-t-transparent flex-shrink-0"></div>
                  <p className="text-sm text-gray-700">
                    Redirection vers Stripe en cours... Veuillez ne pas fermer cette fenêtre.
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep("calendly")}
                  disabled={isProcessing}
                >
                  Retour
                </Button>
                {!isProcessing && (
                  <Button
                    type="button"
                    className="bg-[#379a00] hover:bg-[#5ac900] text-white"
                    onClick={handlePayment}
                  >
                    {`Payer ${totalTTC}€`}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
