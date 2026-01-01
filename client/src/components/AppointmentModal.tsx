import { useState } from 'react';
import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';

interface AppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface AppointmentFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  open,
  onOpenChange,
}) => {
  const [formData, setFormData] = useState<AppointmentFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const notifyOwnerMutation = trpc.system.notifyOwner.useMutation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.firstName && formData.lastName && formData.email && formData.phone) {
      try {
        setIsLoading(true);
        
        // Notifier le propriétaire
        await notifyOwnerMutation.mutateAsync({
          title: 'Nouvelle inscription - Rendez-vous',
          content: `${formData.firstName} ${formData.lastName} (${formData.email}, ${formData.phone}) a pris un rendez-vous.`,
        });

        setSubmitted(true);
        
        // Rediriger vers Calendly après 1 seconde
        setTimeout(() => {
          const calendlyUrl = `https://calendly.com/samanthapl/rdv-exploratoire-high-level-business?name=${encodeURIComponent(formData.firstName + ' ' + formData.lastName)}&email=${encodeURIComponent(formData.email)}`;
          window.open(calendlyUrl, '_blank');
          
          // Fermer le modal après redirection
          setTimeout(() => {
            handleClose();
          }, 500);
        }, 1000);
      } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur lors de l\'inscription. Veuillez réessayer.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleClose = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
    });
    setSubmitted(false);
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-[550px] max-h-[90vh] overflow-hidden flex flex-col shadow-lg">
        {/* Header bleu */}
        <div className="bg-gradient-to-r from-[#004c85] to-[#0066a1] text-white px-10 py-7 rounded-t-lg flex items-center justify-between relative flex-shrink-0">
          <h2 className="text-2xl font-bold -tracking-[0.5px] leading-tight pr-12">
            Prendre un rendez-vous
          </h2>
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center hover:opacity-80 transition-opacity"
            aria-label="Fermer"
          >
            <X size={28} />
          </button>
        </div>

        {/* Contenu */}
        <div className="flex-1 overflow-y-auto p-8">
          {!submitted ? (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <p className="text-gray-700 mb-6">
                Remplissez vos informations pour accéder au calendrier de réservation.
              </p>

              {/* Grille 2 colonnes */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Prénom *</label>
                  <Input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="Votre prénom"
                    className="rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nom *</label>
                  <Input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Votre nom"
                    className="rounded-md"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="votre@email.com"
                  className="rounded-md"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Téléphone *</label>
                <Input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+33 7 XX XX XX XX"
                  className="rounded-md"
                  required
                />
              </div>

              <div className="flex gap-3 pt-6">
                <Button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-md"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-[#0087b2] hover:bg-[#006a8a] text-white font-semibold py-2 rounded-md disabled:opacity-50"
                >
                  {isLoading ? 'Traitement...' : 'Continuer'}
                </Button>
              </div>
            </form>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">✓</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Inscription confirmée !</h3>
              <p className="text-gray-600 mb-6">
                Vous allez être redirigé vers le calendrier de réservation. Si la redirection ne fonctionne pas, cliquez sur le bouton ci-dessous.
              </p>
              <Button
                onClick={() => {
                  const calendlyUrl = `https://calendly.com/samanthapl/rdv-exploratoire-high-level-business?name=${encodeURIComponent(formData.firstName + ' ' + formData.lastName)}&email=${encodeURIComponent(formData.email)}`;
                  window.open(calendlyUrl, '_blank');
                }}
                className="w-full bg-[#0087b2] hover:bg-[#006a8a] text-white font-semibold py-2 rounded-md"
              >
                Ouvrir le calendrier
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
