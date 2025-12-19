import React, { useState } from 'react';
import { X } from 'lucide-react';

interface MasterclassModal3Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  masterclass?: any;
}

export const MasterclassModal3: React.FC<MasterclassModal3Props> = ({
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          masterclassId: '3',
          masterclassTitle: 'Optimiser sa rémunération avec une holding',
          price: 4900,
          customerEmail: formData.email,
          customerName: `${formData.firstName} ${formData.lastName}`,
          customerPhone: formData.phone,
          customerCompany: formData.company,
          customerType: formData.type,
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la création de la session de paiement');
      }

      const { sessionId } = await response.json();
      
      const stripe = (window as any).Stripe;
      if (stripe) {
        await stripe.redirectToCheckout({ sessionId });
      } else {
        throw new Error('Stripe n\'est pas chargé');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      setIsLoading(false);
    }
  };

  if (!open) return null;

  const price = 49;
  const tva = (price * 0.085).toFixed(2);
  const ttc = (price * 1.085).toFixed(2);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
      <div className="bg-white w-full md:w-full md:max-w-[550px] md:rounded-[32px] rounded-t-[32px] max-h-[95vh] md:max-h-[90vh] overflow-y-auto flex flex-col shadow-lg">
        <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] text-white px-4 md:px-10 py-6 md:py-7 sticky top-0 flex items-center justify-between relative flex-shrink-0">
          <h2 className="text-lg md:text-2xl font-bold -tracking-[0.5px] leading-tight pr-10">
            Optimiser sa rémunération et préparer l'avenir avec une holding
          </h2>
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:opacity-80 transition-opacity flex-shrink-0"
            aria-label="Fermer"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 md:px-10 py-6 md:py-10">
          <div className="mb-4 md:mb-5">
            <h3 className="text-base md:text-lg font-bold text-gray-900">S'inscrire et payer</h3>
          </div>

          <div className="mb-6 md:mb-7 space-y-3">
            <p className="text-sm text-gray-600 leading-relaxed">
              Beaucoup d'entrepreneurs pensent d'abord "chiffre d'affaires".
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Peu pensent architecture.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Cette masterclass montre comment une holding peut devenir un levier puissant pour structurer sa rémunération, protéger ce que vous construisez et préparer la suite — avant même de vous sentir "assez grand".
            </p>
          </div>

          <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] rounded-2xl px-5 md:px-7 py-5 md:py-6 mb-6 md:mb-7 flex items-center justify-between text-white flex-shrink-0">
            <div>
              <h4 className="text-xs font-semibold mb-1 opacity-95 tracking-wide">Prix HT</h4>
              <div className="text-3xl md:text-5xl font-bold mb-1 -tracking-[1px]">{price}€</div>
              <p className="text-xs opacity-90">TVA (8.5%)<br/>{tva}€<br/><br/><strong>Total TTC<br/>{ttc}€</strong></p>
            </div>
            <div className="w-12 h-12 md:w-14 md:h-14 border-3 border-white rounded-full flex items-center justify-center flex-shrink-0 text-xl md:text-2xl">
              ✓
            </div>
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-400 px-3 md:px-4 py-3 mb-6 md:mb-7 rounded-sm">
            <p className="text-xs md:text-sm text-gray-700">
              <strong>Important :</strong> Après le paiement, vous recevrez automatiquement par email le lien de connexion à la masterclass en visio (Teams).
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 px-3 md:px-4 py-3 mb-6 rounded-sm">
              <p className="text-xs md:text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <h4 className="text-base md:text-lg font-bold text-gray-900 mb-4 md:mb-6">Vos informations</h4>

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

            <div className="flex flex-col md:flex-row gap-3 pt-4 md:pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex-1 px-4 md:px-6 py-3 md:py-4 rounded-full text-xs md:text-sm font-semibold text-[#004c85] border-2 border-[#004c85] bg-white hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 md:px-6 py-3 md:py-4 rounded-full text-xs md:text-sm font-semibold text-white bg-[#004c85] hover:bg-[#003d6b] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Redirection vers le paiement...' : 'S\'inscrire et payer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
