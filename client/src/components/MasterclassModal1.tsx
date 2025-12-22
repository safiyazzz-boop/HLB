import { useState } from 'react';
import { X } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { ReferralCodeInput } from './ReferralCodeInput';

interface MasterclassModal1Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  masterclass?: any;
}

export const MasterclassModal1: React.FC<MasterclassModal1Props> = ({
  open,
  onOpenChange,
  masterclass,
}) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    type: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [referralDiscount, setReferralDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal'>('stripe');

  const createCheckoutMutation = trpc.masterclass.createCheckoutSession.useMutation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Créer l'enregistrement et la session Stripe via tRPC
      const result = await createCheckoutMutation.mutateAsync({
        masterclassId: 1,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        companyName: formData.company,
        companyType: formData.type,
      });

      if (result.url) {
        // Rediriger vers Stripe Checkout
        window.location.href = result.url;
      } else {
        throw new Error('URL de paiement non disponible');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      setIsLoading(false);
    }
  };

  if (!open) return null;

  const price = 49;
  const discountEuros = referralDiscount / 100;
  const priceAfterDiscount = Math.max(0, price - discountEuros);
  const tva = (priceAfterDiscount * 0.085).toFixed(2);
  const ttc = (priceAfterDiscount * 1.085).toFixed(2);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
      <div className="bg-white w-full md:w-full md:max-w-[550px] md:rounded-[32px] rounded-t-[32px] max-h-[95vh] md:max-h-[90vh] overflow-y-auto flex flex-col shadow-lg">
        {/* Header bleu */}
        <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] text-white px-4 md:px-10 py-6 md:py-7 sticky top-0 flex items-center justify-between relative flex-shrink-0">
          <h2 className="text-lg md:text-2xl font-bold -tracking-[0.5px] leading-tight pr-10">
            Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?
          </h2>
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:opacity-80 transition-opacity flex-shrink-0"
            aria-label="Fermer"
          >
            <X size={24} />
          </button>
        </div>

        {/* Contenu scrollable */}
        <div className="flex-1 overflow-y-auto px-4 md:px-10 py-6 md:py-10">
          {/* Intro */}
          <div className="mb-4 md:mb-5">
            <h3 className="text-base md:text-lg font-bold text-gray-900">S'inscrire et payer</h3>
          </div>

          {/* Description avec sauts de paragraphe */}
          <div className="mb-6 md:mb-7 space-y-3">
            <p className="text-sm text-gray-600 leading-relaxed">
              Beaucoup d'entrepreneurs démarrent avec un statut « par défaut ».
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Puis passent des années à subir leur rémunération, leur trésorerie et leurs charges.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Cette masterclass vous aide à comprendre ce que chaque statut permet réellement — et surtout ce qu'il limite — afin de reprendre le contrôle dès maintenant, sans attendre « plus tard ».
            </p>
          </div>

          {/* Section prix */}
          <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] rounded-2xl px-5 md:px-7 py-5 md:py-6 mb-6 md:mb-7 flex items-center justify-between text-white flex-shrink-0">
            <div>
              <h4 className="text-xs font-semibold mb-1 opacity-95 tracking-wide">Prix HT</h4>
              <div className="text-3xl md:text-5xl font-bold mb-1 -tracking-[1px]">{priceAfterDiscount}€</div>
              {referralDiscount > 0 && (
                <p className="text-xs opacity-90 line-through">Prix original: {price}€</p>
              )}
              <p className="text-xs opacity-90">TVA (8.5%)<br/>{tva}€<br/><br/><strong>Total TTC<br/>{ttc}€</strong></p>
            </div>
            <div className="w-12 h-12 md:w-14 md:h-14 border-3 border-white rounded-full flex items-center justify-center flex-shrink-0 text-xl md:text-2xl">
              ✓
            </div>
          </div>

          {/* Note bleue */}
          <div className="bg-blue-50 border-l-4 border-blue-400 px-3 md:px-4 py-3 mb-6 md:mb-7 rounded-sm">
            <p className="text-xs md:text-sm text-gray-700">
              <strong>Important :</strong> Après le paiement, vous recevrez automatiquement par email le lien de connexion à la masterclass en visio (Teams).
            </p>
          </div>

          {/* Code de parrainage */}
          <div className="mb-6 md:mb-7">
            <ReferralCodeInput
              onCodeApplied={(discount) => setReferralDiscount(discount)}
              onCodeCleared={() => setReferralDiscount(0)}
            />
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 px-3 md:px-4 py-3 mb-6 rounded-sm">
              <p className="text-xs md:text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit}>
            <h4 className="text-base md:text-lg font-bold text-gray-900 mb-4 md:mb-6">Vos informations</h4>

            {/* Grille 2 colonnes */}
            <div className="grid grid-cols-2 gap-3 md:gap-5 mb-4 md:mb-5">
              <div className="flex flex-col">
                <label htmlFor="firstName" className="text-xs md:text-sm font-semibold text-gray-900 mb-2">
                  Prénom
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
                  placeholder="Prénom"
                />
              </div>
              <div className="flex flex-col">
                <label htmlFor="lastName" className="text-xs md:text-sm font-semibold text-gray-900 mb-2">
                  Nom
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
                  placeholder="Nom"
                />
              </div>
            </div>

            {/* Champs pleine largeur */}
            <div className="flex flex-col mb-4 md:mb-5">
              <label htmlFor="email" className="text-xs md:text-sm font-semibold text-gray-900 mb-2">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
                placeholder="votre@email.com"
              />
            </div>

            <div className="flex flex-col mb-4 md:mb-5">
              <label htmlFor="phone" className="text-xs md:text-sm font-semibold text-gray-900 mb-2">
                Téléphone
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
                placeholder="+33 6 12 34 56 78"
              />
            </div>

            <div className="flex flex-col mb-4 md:mb-5">
              <label htmlFor="company" className="text-xs md:text-sm font-semibold text-gray-900 mb-2">
                Nom de votre entreprise
              </label>
              <input
                type="text"
                id="company"
                name="company"
                value={formData.company}
                onChange={handleChange}
                required
                className="px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
                placeholder="Votre entreprise"
              />
            </div>

            <div className="flex flex-col mb-5 md:mb-6">
              <label htmlFor="type" className="text-xs md:text-sm font-semibold text-gray-900 mb-2">
                Type d'entreprise
              </label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                className="px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
              >
                <option value="">Sélectionnez votre type</option>
                <option value="EI">Entreprise Individuelle</option>
                <option value="EURL">EURL</option>
                <option value="SARL">SARL</option>
                <option value="SASU">SASU</option>
                <option value="SAS">SAS</option>
                <option value="AUTRE">Autre</option>
              </select>
            </div>

            {/* Sélection du mode de paiement */}
            <div className="mb-5 md:mb-6 p-3 md:p-4 bg-gray-50 rounded-2xl">
              <label className="text-xs md:text-sm font-semibold text-gray-900 mb-3 block">Mode de paiement</label>
              <div className="flex gap-3 md:gap-4">
                <label className="flex items-center gap-2 md:gap-3 cursor-pointer flex-1">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="stripe"
                    checked={paymentMethod === 'stripe'}
                    onChange={(e) => setPaymentMethod(e.target.value as 'stripe' | 'paypal')}
                    className="w-4 h-4"
                  />
                  <span className="text-xs md:text-sm font-medium text-gray-700">Carte bancaire</span>
                </label>
                <label className="flex items-center gap-2 md:gap-3 cursor-pointer flex-1">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="paypal"
                    checked={paymentMethod === 'paypal'}
                    onChange={(e) => setPaymentMethod(e.target.value as 'stripe' | 'paypal')}
                    className="w-4 h-4"
                  />
                  <span className="text-xs md:text-sm font-medium text-gray-700">PayPal</span>
                </label>
              </div>
            </div>

            {/* Boutons */}
            <div className="flex flex-col md:flex-row gap-3 pt-4 md:pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex-1 px-4 md:px-6 py-3 md:py-4 rounded-md text-xs md:text-sm font-semibold text-[#004c85] border-2 border-[#004c85] bg-white hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 md:px-6 py-3 md:py-4 rounded-md text-xs md:text-sm font-semibold text-white bg-[#004c85] hover:bg-[#003d6b] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Redirection vers le paiement...' : `S'inscrire et payer avec ${paymentMethod === 'stripe' ? 'Stripe' : 'PayPal'}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
