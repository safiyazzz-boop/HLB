import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { ReferralCodeInput } from './ReferralCodeInput';

interface AppointmentPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: (data: AppointmentFormData) => Promise<void>;
  isLoading?: boolean;
}

export interface AppointmentFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  type: string;
  date: string;
  time: string;
  subject: string;
}

export const AppointmentPaymentModal: React.FC<AppointmentPaymentModalProps> = ({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState<AppointmentFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    type: '',
    date: '',
    time: '',
    subject: '',
  });
  const [referralDiscount, setReferralDiscount] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal'>('stripe');
  const eventListenerRef = useRef<((e: any) => void) | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Calendly event listener for slot selection
  useEffect(() => {
    const handleCalendlyEvent = (e: any) => {
      if (e.data.event && e.data.event.indexOf('calendly.') === 0) {
        // Detect when user schedules an event
        if (e.data.event === 'calendly.event_scheduled') {
          // Store the selected slot
          const eventData = e.data.payload?.event;
          if (eventData) {
            setSelectedSlot(JSON.stringify({
              uri: eventData.uri,
              startTime: eventData.start_time,
              endTime: eventData.end_time,
              name: eventData.name
            }));
            console.log('Calendly event scheduled:', eventData);
          }
        }
        // Also detect page_view to know when Calendly is ready
        else if (e.data.event === 'calendly.page_view') {
          console.log('Calendly page view:', e.data.payload);
        }
      }
    };
    
    eventListenerRef.current = handleCalendlyEvent;
    window.addEventListener('message', handleCalendlyEvent);
    return () => {
      if (eventListenerRef.current) {
        window.removeEventListener('message', eventListenerRef.current);
      }
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit && selectedSlot) {
      await onSubmit(formData);
    }
  };

  if (!open) return null;

  const price = 39;
  const discountEuros = referralDiscount / 100;
  const priceAfterDiscount = Math.max(0, price - discountEuros);
  const tva = (priceAfterDiscount * 0.085).toFixed(2);
  const ttc = (priceAfterDiscount * 1.085).toFixed(2);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-[32px] w-full max-w-[550px] max-h-[70vh] overflow-hidden flex flex-col shadow-lg">
        {/* Header bleu */}
        <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] text-white px-10 py-7 rounded-t-[32px] flex items-center justify-between relative flex-shrink-0">
          <h2 className="text-2xl font-bold -tracking-[0.5px] leading-tight pr-12">
            Rendez-vous Exploratoire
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
          {/* Description */}
          <div className="mb-7">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Rendez-vous exploratoire (20 min)
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Un échange structuré pour faire le point sur votre situation, identifier les leviers prioritaires (statut, rémunération, trésorerie, financement) et déterminer les prochaines étapes pertinentes.
            </p>
          </div>

          {/* Note orange */}
          <div className="bg-orange-50 border-l-4 border-orange-400 px-4 py-3 mb-7 rounded-sm">
            <div className="flex gap-3">
              <div className="text-orange-500 font-bold text-lg flex-shrink-0">ⓘ</div>
              <p className="text-sm text-gray-700">
                <strong>À NOTER :</strong> Ce rendez-vous n'est pas un accompagnement, mais un temps de clarté et d'orientation.
              </p>
            </div>
          </div>

          {/* Code de parrainage */}
          <div className="mb-7">
            <ReferralCodeInput
              onCodeApplied={(discount) => setReferralDiscount(discount)}
              onCodeCleared={() => setReferralDiscount(0)}
            />
          </div>

          {/* Section prix */}
          <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] rounded-2xl px-7 py-6 mb-7 flex items-center justify-between text-white flex-shrink-0">
            <div>
              <h4 className="text-xs font-semibold mb-1 opacity-95 tracking-wide">Prix du rendez-vous</h4>
              <div className="text-5xl font-bold mb-1 -tracking-[1px]">{priceAfterDiscount}€ HT</div>
              {referralDiscount > 0 && (
                <p className="text-xs opacity-90 line-through">Prix original: {price}€</p>
              )}
              <p className="text-xs opacity-90">TVA (8.5%): {tva}€<br/>TTC: {ttc}€</p>
            </div>
            <div className="w-14 h-14 border-3 border-white rounded-full flex items-center justify-center flex-shrink-0 text-2xl">
              ✓
            </div>
          </div>

          {/* Message de sélection du créneau */}
          {!selectedSlot && (
            <div className="bg-blue-50 border-l-4 border-blue-400 px-4 py-3 mb-7 rounded-sm">
              <p className="text-sm text-gray-700">
                Sélectionnez un créneau dans le calendrier Calendly ci-dessus, puis cliquez sur "Confirmer et payer".
              </p>
            </div>
          )}
          {selectedSlot && (
            <div className="bg-green-50 border-l-4 border-green-400 px-4 py-3 mb-7 rounded-sm">
              <p className="text-sm text-gray-700">
                ✓ Créneau sélectionné. Vous pouvez maintenant confirmer et payer.
              </p>
            </div>
          )}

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
                  className="px-4 py-3.5 border-[1.5px] border-gray-300 rounded-3xl text-sm font-normal transition-all focus:outline-none focus:border-[#004c85] focus:ring-4 focus:ring-blue-100"
                  required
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
                  className="px-4 py-3.5 border-[1.5px] border-gray-300 rounded-3xl text-sm font-normal transition-all focus:outline-none focus:border-[#004c85] focus:ring-4 focus:ring-blue-100"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5 mb-5">
              <div className="flex flex-col">
                <label htmlFor="email" className="text-sm font-semibold text-gray-900 mb-2.5">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="px-4 py-3.5 border-[1.5px] border-gray-300 rounded-3xl text-sm font-normal transition-all focus:outline-none focus:border-[#004c85] focus:ring-4 focus:ring-blue-100"
                  required
                />
              </div>
              <div className="flex flex-col">
                <label htmlFor="phone" className="text-sm font-semibold text-gray-900 mb-2.5">
                  Téléphone
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="px-4 py-3.5 border-[1.5px] border-gray-300 rounded-3xl text-sm font-normal transition-all focus:outline-none focus:border-[#004c85] focus:ring-4 focus:ring-blue-100"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5 mb-5">
              <div className="flex flex-col">
                <label htmlFor="company" className="text-sm font-semibold text-gray-900 mb-2.5">
                  Nom de l'entreprise
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="px-4 py-3.5 border-[1.5px] border-gray-300 rounded-3xl text-sm font-normal transition-all focus:outline-none focus:border-[#004c85] focus:ring-4 focus:ring-blue-100"
                  required
                />
              </div>
              <div className="flex flex-col">
                <label htmlFor="type" className="text-sm font-semibold text-gray-900 mb-2.5">
                  Type d'entreprise
                </label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="px-4 py-3.5 border-[1.5px] border-gray-300 rounded-3xl text-sm font-normal transition-all focus:outline-none focus:border-[#004c85] focus:ring-4 focus:ring-blue-100 bg-white"
                  required
                >
                  <option value="">Sélectionner</option>
                  <option value="SARL">SARL</option>
                  <option value="SASU">SASU</option>
                  <option value="EURL">EURL</option>
                  <option value="EI">Entreprise Individuelle</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5 mb-5">
              <div className="flex flex-col">
                <label htmlFor="date" className="text-sm font-semibold text-gray-900 mb-2.5">
                  Date préférée
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="px-4 py-3.5 border-[1.5px] border-gray-300 rounded-3xl text-sm font-normal transition-all focus:outline-none focus:border-[#004c85] focus:ring-4 focus:ring-blue-100"
                  required
                />
              </div>
              <div className="flex flex-col">
                <label htmlFor="time" className="text-sm font-semibold text-gray-900 mb-2.5">
                  Heure préférée
                </label>
                <input
                  type="time"
                  id="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  className="px-4 py-3.5 border-[1.5px] border-gray-300 rounded-3xl text-sm font-normal transition-all focus:outline-none focus:border-[#004c85] focus:ring-4 focus:ring-blue-100"
                  required
                />
              </div>
            </div>

            <div className="mb-8">
              <label htmlFor="subject" className="text-sm font-semibold text-gray-900 mb-2.5 block">
                Sujet du rendez-vous
              </label>
              <textarea
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className="w-full px-4 py-3.5 border-[1.5px] border-gray-300 rounded-3xl text-sm font-normal transition-all focus:outline-none focus:border-[#004c85] focus:ring-4 focus:ring-blue-100 resize-none"
                rows={4}
                required
              />
            </div>

            {/* Sélection du mode de paiement */}
            <div className="mb-6 p-4 bg-gray-50 rounded-2xl">
              <label className="text-sm font-semibold text-gray-900 mb-3 block">Mode de paiement</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-3 cursor-pointer flex-1">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="stripe"
                    checked={paymentMethod === 'stripe'}
                    onChange={(e) => setPaymentMethod(e.target.value as 'stripe' | 'paypal')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-gray-700">Carte bancaire (Stripe)</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer flex-1">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="paypal"
                    checked={paymentMethod === 'paypal'}
                    onChange={(e) => setPaymentMethod(e.target.value as 'stripe' | 'paypal')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-gray-700">PayPal</span>
                </label>
              </div>
            </div>

            {/* Boutons */}
            <div className="flex gap-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex-1 px-6 py-4 rounded-md text-sm font-semibold text-[#004c85] border-2 border-[#004c85] bg-white hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isLoading || !selectedSlot}
                className={`flex-1 px-6 py-4 rounded-md text-sm font-semibold text-white transition-colors ${
                  selectedSlot
                    ? 'bg-[#004c85] hover:bg-[#003d6b]'
                    : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                {isLoading ? 'Traitement...' : `Payer avec ${paymentMethod === 'stripe' ? 'Stripe' : 'PayPal'}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
