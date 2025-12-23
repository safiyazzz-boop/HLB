import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, Mail } from 'lucide-react';

interface EbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (email: string) => Promise<void>;
  isLoading?: boolean;
  isSubmitted?: boolean;
}

export function EbookModal({ isOpen, onClose, onSubmit, isLoading = false, isSubmitted = false }: EbookModalProps) {
  const [email, setEmail] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      await onSubmit(email);
      setEmail('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Green Header - Overlapping */}
        <div className="bg-gradient-to-r from-[#379a00] to-[#5ac900] text-white px-6 md:px-8 py-6 md:py-8 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl md:text-2xl font-bold">Télécharger l'ebook</h2>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-full p-1 transition"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* White Content Area */}
        <div className="bg-white px-6 md:px-8 py-6 md:py-8">
          {isSubmitted ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-green-600 font-semibold mb-2">Merci !</p>
              <p className="text-gray-600 text-sm">L'ebook a été envoyé à votre adresse email.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Votre adresse email *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre@email.com"
                    required
                    disabled={isLoading}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#379a00] focus:border-transparent transition disabled:bg-gray-50"
                  />
                </div>
              </div>

              <p className="text-xs text-gray-500 italic">
                Nous ne partagerons jamais votre email avec des tiers.
              </p>

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={isLoading || !email.trim()}
                  className="flex-1 bg-[#379a00] hover:bg-[#5ac900] text-white font-semibold py-2.5 rounded-md transition disabled:opacity-50"
                >
                  {isLoading ? 'Envoi en cours...' : 'Recevoir l\'ebook'}
                </Button>
                <Button
                  type="button"
                  onClick={onClose}
                  disabled={isLoading}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2.5 rounded-md transition disabled:opacity-50"
                >
                  Fermer
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
