import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Mail, CheckCircle, AlertCircle, Loader } from "lucide-react";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const subscribeNewsletter = trpc.newsletter.subscribe.useMutation();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setError("Veuillez entrer votre email");
      return;
    }

    // Validation email simple
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Veuillez entrer un email valide");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await subscribeNewsletter.mutateAsync({ email });
      setSubmitted(true);
      setEmail("");
      
      // Réinitialiser après 5 secondes
      setTimeout(() => {
        setSubmitted(false);
      }, 5000);
    } catch (err: any) {
      if (err.message?.includes("already")) {
        setError("Cet email est déjà inscrit à notre newsletter");
      } else {
        setError("Une erreur s'est produite. Veuillez réessayer.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <div>
            <p className="font-semibold text-green-900">Inscription confirmée!</p>
            <p className="text-sm text-green-700">
              Merci de vous être inscrit à notre newsletter. Vous recevrez nos dernières actualités.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-center md:text-left">
      <div className="flex items-center gap-2 mb-3 md:flex-row flex-col">
        <Mail className="w-5 h-5 text-blue-100 md:block hidden" />
        <h4 className="font-semibold text-sm md:text-base">Newsletter</h4>
      </div>
      
      <p className="text-blue-100 text-sm">
        Recevez nos conseils et actualités<br />directement dans votre boîte mail
      </p>

      <form onSubmit={handleSubscribe} className="space-y-2">
        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="Votre email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            disabled={loading}
            className="flex-1 bg-blue-900 border-blue-700 text-white placeholder:text-blue-300"
          />
          <Button
            type="submit"
            disabled={loading || !email.trim()}
            className="whitespace-nowrap bg-[#00c4ea] hover:bg-[#00b0d4] text-white"
          >
            {loading ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              "S'inscrire"
            )}
          </Button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-300 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>
    </div>
  );
}
