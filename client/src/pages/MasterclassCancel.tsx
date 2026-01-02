import React from 'react';
import { XCircle, ArrowLeft } from 'lucide-react';
import { useLocation } from 'wouter';

export default function MasterclassCancel() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#004c85] to-[#0087b2] flex items-center justify-center p-4">
      <div className="bg-white rounded-[32px] shadow-2xl max-w-[600px] w-full p-6 md:p-12 text-center">
        {/* Icône d'annulation */}
        <div className="flex justify-center mb-6">
          <XCircle size={80} className="text-red-500" />
        </div>

        {/* Titre */}
        <h1 className="text-3xl md:text-4xl font-bold text-[#004c85] mb-4">
          Paiement annulé
        </h1>

        {/* Message */}
        <p className="text-gray-700 text-lg mb-6 leading-relaxed">
          Votre paiement a été annulé. Vous pouvez réessayer à tout moment.
        </p>

        {/* Raisons possibles */}
        <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
          <h3 className="font-bold text-gray-900 mb-4">Que s'est-il passé ?</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex gap-2">
              <span>•</span>
              <span>Vous avez fermé la page de paiement</span>
            </li>
            <li className="flex gap-2">
              <span>•</span>
              <span>Votre paiement a été refusé par votre banque</span>
            </li>
            <li className="flex gap-2">
              <span>•</span>
              <span>Une erreur technique s'est produite</span>
            </li>
          </ul>
        </div>

        {/* Boutons */}
        <div className="flex flex-col md:flex-row gap-3">
          <button
            onClick={() => setLocation('/#masterclass')}
            className="flex-1 px-6 py-3 rounded-full text-white bg-[#004c85] hover:bg-[#003d6b] transition-colors font-semibold flex items-center justify-center gap-2"
          >
            <ArrowLeft size={20} />
            Retour aux masterclass
          </button>
          <button
            onClick={() => setLocation('/')}
            className="flex-1 px-6 py-3 rounded-full text-[#004c85] border-2 border-[#004c85] bg-white hover:bg-gray-50 transition-colors font-semibold"
          >
            Accueil
          </button>
        </div>

        {/* Support */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-3">Vous avez besoin d'aide ?</p>
          <a
            href="https://wa.me/33749028341"
            className="inline-block px-6 py-2 rounded-full text-sm font-semibold text-white bg-green-500 hover:bg-green-600 transition-colors"
          >
            Contactez-nous sur WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
