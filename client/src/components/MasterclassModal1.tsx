import React, { useState } from 'react';
import { X } from 'lucide-react';

interface MasterclassModal1Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: (data: MasterclassFormData) => Promise<void>;
  isLoading?: boolean;
}

export interface MasterclassFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  type: string;
}

export const MasterclassModal1: React.FC<MasterclassModal1Props> = ({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState<MasterclassFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    type: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) {
      await onSubmit(formData);
    }
  };

  const price = 49;
  const tva = (price * 0.085).toFixed(2);
  const ttc = (price * 1.085).toFixed(2);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[32px] w-full max-w-[550px] max-h-[90vh] overflow-hidden flex flex-col shadow-lg">
        {/* Header bleu */}
        <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] text-white px-10 py-7 rounded-t-[32px] flex items-center justify-between relative flex-shrink-0">
          <h2 className="text-2xl font-bold -tracking-[0.5px] leading-tight pr-12">
            Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?
          </h2>
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center hover:opacity-80 transition-opacity"
            aria-label="Fermer"
          >
            <X size={28} />
          </button>
        </div>

        {/* Contenu blanc scrollable */}
        <div className="flex-1 overflow-y-auto px-10 py-10">
          {/* Intro */}
          <div className="mb-5">
            <h3 className="text-lg font-bold text-gray-900">S'inscrire et payer</h3>
          </div>

          {/* Description avec sauts de paragraphe */}
          <div className="mb-7 space-y-3">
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
          <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] rounded-2xl px-7 py-6 mb-7 flex items-center justify-between text-white flex-shrink-0">
            <div>
              <h4 className="text-xs font-semibold mb-1 opacity-95 tracking-wide">Prix HT</h4>
              <div className="text-5xl font-bold mb-1 -tracking-[1px]">{price}€</div>
              <p className="text-xs opacity-90">TVA (8.5%)<br/>{tva}€<br/><br/><strong>Total TTC<br/>{ttc}€</strong></p>
            </div>
            <div className="w-14 h-14 border-3 border-white rounded-full flex items-center justify-center flex-shrink-0 text-2xl">
              ✓
            </div>
          </div>

          {/* Note bleue */}
          <div className="bg-blue-50 border-l-4 border-blue-400 px-4 py-3 mb-7 rounded-sm">
            <p className="text-sm text-gray-700">
              <strong>Important :</strong> Après le paiement, vous recevrez automatiquement par email le lien de connexion à la masterclass en visio (Teams).
            </p>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit}>
            <h4 className="text-lg font-bold text-gray-900 mb-6">Vos informations</h4>

            {/* Grille 2 colonnes */}
            <div className="grid grid-cols-2 gap-5 mb-5">
              <div className="flex flex-col">
                <label htmlFor="firstName" className="text-sm font-semibold text-gray-900 mb-2.5">
                  Prénom
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
                  placeholder="Votre prénom"
                />
              </div>
              <div className="flex flex-col">
                <label htmlFor="lastName" className="text-sm font-semibold text-gray-900 mb-2.5">
                  Nom
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
                  placeholder="Votre nom"
                />
              </div>
            </div>

            {/* Champs pleine largeur */}
            <div className="flex flex-col mb-5">
              <label htmlFor="email" className="text-sm font-semibold text-gray-900 mb-2.5">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
                placeholder="votre@email.com"
              />
            </div>

            <div className="flex flex-col mb-5">
              <label htmlFor="phone" className="text-sm font-semibold text-gray-900 mb-2.5">
                Téléphone
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
                placeholder="+33 6 12 34 56 78"
              />
            </div>

            <div className="flex flex-col mb-5">
              <label htmlFor="company" className="text-sm font-semibold text-gray-900 mb-2.5">
                Nom de votre entreprise
              </label>
              <input
                type="text"
                id="company"
                name="company"
                value={formData.company}
                onChange={handleChange}
                required
                className="px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
                placeholder="Votre entreprise"
              />
            </div>

            <div className="flex flex-col mb-6">
              <label htmlFor="type" className="text-sm font-semibold text-gray-900 mb-2.5">
                Type d'entreprise
              </label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                className="px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#004c85]"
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

            {/* Boutons */}
            <div className="flex gap-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex-1 px-6 py-4 rounded-full text-sm font-semibold text-[#004c85] border-2 border-[#004c85] bg-white hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-6 py-4 rounded-full text-sm font-semibold text-white bg-[#004c85] hover:bg-[#003d6b] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Traitement...' : 'S\'inscrire et payer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
