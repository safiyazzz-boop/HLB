import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

interface CalendlyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  calendlyUrl?: string;
}

export function CalendlyModal({
  open,
  onOpenChange,
  calendlyUrl = "https://calendly.com/samantha-hlb/masterclass",
}: CalendlyModalProps) {
  const [step, setStep] = useState<"booking" | "confirmation">("booking");

  useEffect(() => {
    if (open) {
      setStep("booking");
    }
  }, [open]);

  const handleClose = () => {
    setStep("booking");
    onOpenChange(false);
  };

  // Listen for Calendly event
  useEffect(() => {
    if (open && step === "booking") {
      const handleCalendlyEvent = () => {
        setStep("confirmation");
      };

      // Calendly fires this event when a booking is confirmed
      window.addEventListener("message", (e) => {
        if (e.data.event && e.data.event.indexOf("calendly") === 0) {
          if (e.data.event === "calendly.event_scheduled") {
            handleCalendlyEvent();
          }
        }
      });

      return () => {
        window.removeEventListener("message", handleCalendlyEvent);
      };
    }
  }, [open, step]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        {step === "booking" ? (
          <>
            <DialogHeader>
              <DialogTitle>Réserver votre Masterclass</DialogTitle>
            </DialogHeader>
            <div className="w-full h-[600px] overflow-hidden rounded-lg border border-border">
              <iframe
                src={calendlyUrl}
                width="100%"
                height="100%"
                frameBorder="0"
                title="Calendly Booking"
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={handleClose}>
                Fermer
              </Button>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Réservation confirmée !</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Card className="p-6 bg-green-50 border-green-200">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-green-900">
                      Votre place est réservée !
                    </h3>
                    <p className="text-sm text-green-700 mt-2">
                      Je vous envoie le lien de paiement par email. Vous avez 48h pour payer sinon la réservation sera annulée.
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button onClick={handleClose}>
                Fermer
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
