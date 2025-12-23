import React, { useEffect, useState } from 'react';
import { CheckCircle, Mail } from 'lucide-react';
import { useLocation } from 'wouter';

export default function MasterclassSuccess() {
  const [, setLocation] = useLocation();
  const [sessionId, setSessionId] = useState('');

  useEffect(() => {
    // Récupérer le session_id de l'URL
    const params = new URLSearchParams(window.location.search);
    const id = params.get('session_id');
    if (id) {
      setSessionId(id);
      
      // Track conversion in Google Analytics
      if ((window as any).gtag) {
        (window as any).gtag('event', 'purchase', {
          event_category: 'masterclass',
          event_label: 'masterclass_payment_success',
          value: 53.17,
          currency: 'EUR',
          transaction_id: id,
        });
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#004c85] to-[#0087b2] flex items-center justify-center p-4">
      <div className="bg-white rounded-[32px] shadow-2xl max-w-[600px] w-full p-6 md:p-12 text-center">
        {/* Icône de succès */}
        <div className="flex justify-center mb-6">
          <CheckCircle size={80} className="text-green-500" />
        </div>

        {/* Titre */}
        <h1 className="text-3xl md:text-4xl font-bold text-[#004c85] mb-4">
          Paiement réussi !
        </h1>

        {/* Message */}
        <p className="text-gray-700 text-lg mb-6 leading-relaxed">
          Merci pour votre inscription à la masterclass. Votre paiement a été traité avec succès.
        </p>

        {/* Email info */}
        <div className="bg-blue-50 border-l-4 border-blue-400 px-4 py-4 mb-8 rounded-sm text-left">
          <div className="flex items-start gap-3">
            <Mail className="text-blue-600 flex-shrink-0 mt-1" size={20} />
            <div>
              <p className="font-semibold text-gray-900 mb-1">Vérifiez votre email</p>
              <p className="text-sm text-gray-700">
                Vous recevrez sous peu un email contenant le lien de connexion à la masterclass en visio (Teams).
              </p>
            </div>
          </div>
        </div>

        {/* Prochaines étapes */}
        <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
          <h3 className="font-bold text-gray-900 mb-4">Prochaines étapes :</h3>
          <ol className="space-y-3 text-sm text-gray-700">
            <li className="flex gap-3">
              <span className="font-bold text-[#004c85] flex-shrink-0">1.</span>
              <span>Consultez votre email (vérifiez aussi les spams)</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-[#004c85] flex-shrink-0">2.</span>
              <span>Cliquez sur le lien Teams pour rejoindre la masterclass</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-[#004c85] flex-shrink-0">3.</span>
              <span>Préparez vos questions - c'est une session interactive !</span>
            </li>
          </ol>
        </div>

        {/* Boutons */}
        <div className="flex flex-col md:flex-row gap-3">
          <button
            onClick={() => setLocation('/')}
            className="flex-1 px-6 py-3 rounded-full text-white bg-[#004c85] hover:bg-[#003d6b] transition-colors font-semibold"
          >
            Retour à l'accueil
          </button>
          <button
            onClick={() => setLocation('/#masterclass')}
            className="flex-1 px-6 py-3 rounded-full text-[#004c85] border-2 border-[#004c85] bg-white hover:bg-gray-50 transition-colors font-semibold"
          >
            Voir les autres masterclass
          </button>
        </div>

        {/* Session ID pour debug */}
        {sessionId && (
          <p className="text-xs text-gray-500 mt-6">
            Session ID: {sessionId}
          </p>
        )}
      </div>
    </div>
  );
}
