import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { CheckCircle, AlertCircle, Loader } from "lucide-react";
import { Confetti } from "./Confetti";

interface ReferralCodeInputProps {
  onCodeApplied?: (discount: number) => void;
  onCodeCleared?: () => void;
}

export function ReferralCodeInput({ onCodeApplied, onCodeCleared }: ReferralCodeInputProps) {
  const [referralCode, setReferralCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const handleApplyCode = async () => {
    if (!referralCode.trim()) {
      setError("Veuillez entrer un code de parrainage");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Utiliser useQuery avec enabled: false pour avoir accès à refetch
      const { data: result } = await trpc.referral.getCode.useQuery({ code: referralCode }, { enabled: false });
      
      if (result && result.isActive) {
        const discountAmount = 500; // 5€ en centimes
        setAppliedCode(referralCode);
        setDiscount(discountAmount);
        setShowConfetti(true);
        if (onCodeApplied) {
          onCodeApplied(discountAmount);
        }
      } else {
        setError("Code de parrainage invalide ou expiré");
      }
    } catch (err) {
      setError("Code de parrainage invalide");
    } finally {
      setLoading(false);
    }
  };

  const handleClearCode = () => {
    setReferralCode("");
    setAppliedCode(null);
    setDiscount(0);
    setError("");
    if (onCodeCleared) {
      onCodeCleared();
    }
  };

  if (appliedCode) {
    return (
      <>
        {showConfetti && <Confetti />}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-green-900">Code appliqué avec succès</p>
              <p className="text-sm text-green-700">
                Réduction de <strong>5,00€</strong> appliquée à votre achat
              </p>
            </div>
            <button
              onClick={handleClearCode}
              className="text-sm text-green-600 hover:text-green-900 underline"
            >
              Modifier
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Code de parrainage (optionnel)
      </label>
      <div className="flex gap-2">
        <Input
          type="text"
          placeholder="Entrez votre code de parrainage"
          value={referralCode}
          onChange={(e) => {
            setReferralCode(e.target.value.toUpperCase());
            setError("");
          }}
          disabled={loading}
          className="flex-1"
        />
        <Button
          onClick={handleApplyCode}
          disabled={loading || !referralCode.trim()}
          variant="outline"
          className="whitespace-nowrap"
        >
          {loading ? (
            <Loader className="w-4 h-4 animate-spin" />
          ) : (
            "Appliquer"
          )}
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-600 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <p className="text-xs text-gray-500">
        Vous avez un code de parrainage ? Entrez-le pour bénéficier d'une réduction de 5€. Le parrain bénéficiera également d'une réduction de 5€ sur sa prochaine achat.
      </p>
    </div>
  );
}
