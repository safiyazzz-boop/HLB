import { useState, useEffect } from 'react';
import { Copy, Check, Share2, TrendingUp } from 'lucide-react';
import { trpc } from '@/lib/trpc';

export function ReferralPage() {
  const { data: user } = trpc.auth.me.useQuery();
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [isLoadingCode, setIsLoadingCode] = useState(false);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [stats, setStats] = useState<any>(null);

  const createCodeMutation = trpc.referral.createCode.useMutation();
  const getStatsQuery = trpc.referral.getStats.useQuery(
    { email: email || '' },
    { enabled: !!email }
  );

  // Charger les données au montage
  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  // Charger les stats quand l'email change
  useEffect(() => {
    if (getStatsQuery.data) {
      setStats(getStatsQuery.data);
      if (getStatsQuery.data.codes && getStatsQuery.data.codes.length > 0) {
        setReferralCode(getStatsQuery.data.codes[0].code);
      }
    }
  }, [getStatsQuery.data]);

  const handleCreateCode = async () => {
    if (!email) return;

    setIsLoadingCode(true);
    try {
      const result = await createCodeMutation.mutateAsync({
        email,
        firstName: user?.email?.split('@')[0] || 'Utilisateur',
        lastName: '',
      });
      setReferralCode(result.code);
      // Recharger les stats
      getStatsQuery.refetch();
    } catch (error) {
      console.error('Erreur lors de la création du code:', error);
    } finally {
      setIsLoadingCode(false);
    }
  };

  const handleCopyCode = () => {
    if (referralCode) {
      navigator.clipboard.writeText(referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareCode = () => {
    if (referralCode) {
      const shareText = `Rejoins-moi avec mon code de parrainage: ${referralCode}\nBénéficie de 5€ de réduction sur ta première masterclass ou ton rendez-vous exploratoire!`;
      
      if (navigator.share) {
        navigator.share({
          title: 'Code de parrainage High Level Business',
          text: shareText,
        });
      } else {
        // Fallback: copier et afficher un message
        navigator.clipboard.writeText(shareText);
        alert('Texte copié dans le presse-papiers!');
      }
    }
  };

  const referralLink = referralCode 
    ? `${window.location.origin}?referral=${referralCode}`
    : '';

  const totalReferrals = stats?.uses?.length || 0;
  const totalDiscountGiven = stats?.totalDiscountGiven || 0;
  const masterclassSales = stats?.uses?.filter((u: any) => u.paymentType === 'masterclass').length || 0;
  const appointmentSales = stats?.uses?.filter((u: any) => u.paymentType === 'appointment').length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* En-tête */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Votre Programme de Parrainage
          </h1>
          <p className="text-lg text-gray-600">
            Partagez votre code et gagnez 5€ de réduction pour chaque personne parrainée
          </p>
        </div>

        {/* Section Code de Parrainage */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-6 h-6 text-[#004c85]" />
            <h2 className="text-2xl font-bold text-gray-900">Votre Code de Parrainage</h2>
          </div>

          {referralCode ? (
            <div className="space-y-6">
              {/* Affichage du code */}
              <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] rounded-xl p-6 text-white">
                <p className="text-sm opacity-90 mb-2">Code de parrainage</p>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold tracking-wider">{referralCode}</span>
                  <button
                    onClick={handleCopyCode}
                    className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5" />
                        <span>Copié!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        <span>Copier</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Lien de partage */}
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-2">Lien de partage</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={referralLink}
                    readOnly
                    className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-600"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(referralLink);
                      alert('Lien copié!');
                    }}
                    className="px-4 py-2 bg-[#004c85] text-white rounded-lg hover:bg-[#003d6b] transition-colors"
                  >
                    Copier
                  </button>
                </div>
              </div>

              {/* Bouton de partage */}
              <button
                onClick={handleShareCode}
                className="w-full flex items-center justify-center gap-2 bg-[#00c4ea] hover:bg-[#00b0d4] text-white font-semibold py-3 rounded-lg transition-colors"
              >
                <Share2 className="w-5 h-5" />
                Partager le Code
              </button>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-6">
                Vous n'avez pas encore de code de parrainage. Créez-en un pour commencer à parrainer!
              </p>
              <button
                onClick={handleCreateCode}
                disabled={isLoadingCode}
                className="px-8 py-3 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003d6b] transition-colors disabled:opacity-50"
              >
                {isLoadingCode ? 'Création...' : 'Créer Mon Code'}
              </button>
            </div>
          )}
        </div>

        {/* Section Statistiques */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Vos Statistiques</h2>

          {getStatsQuery.isLoading ? (
            <div className="text-center py-8">
              <p className="text-gray-600">Chargement des statistiques...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Cartes de statistiques */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6">
                <p className="text-sm text-gray-600 mb-2">Personnes Parrainées</p>
                <p className="text-4xl font-bold text-[#004c85]">{totalReferrals}</p>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6">
                <p className="text-sm text-gray-600 mb-2">Réductions Gagnées</p>
                <p className="text-4xl font-bold text-green-600">{(totalDiscountGiven / 100).toFixed(2)}€</p>
              </div>

              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6">
                <p className="text-sm text-gray-600 mb-2">Masterclass Vendues</p>
                <p className="text-4xl font-bold text-orange-600">{masterclassSales}</p>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6">
                <p className="text-sm text-gray-600 mb-2">Rendez-vous Vendus</p>
                <p className="text-4xl font-bold text-purple-600">{appointmentSales}</p>
              </div>
            </div>
          )}
        </div>

        {/* Section Comment ça marche */}
        <div className="bg-blue-50 rounded-2xl p-8 mt-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Comment ça marche?</h3>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-[#004c85] text-white rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Partagez votre code</h4>
                <p className="text-sm text-gray-600">Envoyez votre code de parrainage à vos amis et collègues</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-[#004c85] text-white rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Ils s'inscrivent</h4>
                <p className="text-sm text-gray-600">Ils utilisent votre code lors de leur inscription à une masterclass ou un rendez-vous</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-[#004c85] text-white rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Vous gagnez 5€</h4>
                <p className="text-sm text-gray-600">Vous recevez 5€ de réduction sur votre prochain achat, et votre ami aussi!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReferralPage;
