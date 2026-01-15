import { useState } from 'react';
import { trpc } from '@/lib/trpc';

interface EbookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EbookModal({ isOpen, onClose }: EbookModalProps) {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [success, setSuccess] = useState(false);
  const [downloadLink, setDownloadLink] = useState<string | null>(null);

  const mutation = trpc.ebook.requestEbook.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        // Construire le lien de téléchargement
        const baseUrl = window.location.origin;
        setDownloadLink(`${baseUrl}/api/download-ebook?token=${data.token}`);
        setSuccess(true);
      }
    },
    onError: (error) => {
      console.error('Erreur:', error);
      setEmailError('Une erreur est survenue. Veuillez réessayer.');
    },
  });

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Valider l'email
    if (!email.trim()) {
      setEmailError('Email requis');
      return;
    }
    
    if (!validateEmail(email)) {
      setEmailError('Email invalide');
      return;
    }
    
    setEmailError('');
    mutation.mutate({ email });
  };

  const handleClose = () => {
    setSuccess(false);
    setDownloadLink(null);
    setEmail('');
    setEmailError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-12 overflow-y-auto max-h-[90vh] relative">
        <button
          onClick={handleClose}
          className="modal-close-btn"
          style={{
            position: 'absolute',
            right: '20px',
            top: '20px',
            color: '#0055A5',
            fontSize: '28px',
          }}
        >
          ✕
        </button>
        {!success ? (
          <>
            <h2 className="text-3xl font-bold text-green-600 mb-8 text-center">Télécharger l'ebook gratuitement</h2>
            <p className="text-lg leading-relaxed mb-12 text-gray-700">
              Ce guide propose une lecture structurée des différences réelles entre l'entreprise individuelle, l'EURL et la SASU.<br /><br />
              Il aborde les impacts concrets du statut sur la rémunération du dirigeant, les charges, la trésorerie et les marges de manœuvre à moyen terme.<br /><br />
              L'objectif n'est pas de recommander un statut universel, mais de rendre visibles des règles souvent implicites, afin de comprendre ce que chaque structure permet — et ce qu'elle limite — selon une situation donnée.<br /><br />
              Un support pour poser un cadre, comparer les options et disposer d'éléments factuels avant de décider.
            </p>
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-xl font-medium mb-4">Votre adresse email *</label>
                <input 
                  type="email" 
                  placeholder="votre@email.com" 
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError('');
                  }}
                  className={`w-full p-6 border-2 rounded-xl text-xl focus:outline-none focus:border-green-600 ${emailError ? 'border-red-500' : 'border-gray-300'}`}
                />
                {emailError && <p className="text-red-500 text-lg mt-2">{emailError}</p>}
              </div>
              <p className="text-gray-600 text-lg">Nous ne partagerons jamais votre email avec des tiers.</p>
              <div className="flex gap-8 flex-col-reverse">
                <button 
                  type="button" 
                  onClick={handleClose} 
                  className="modal-cancel-btn"
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  disabled={mutation.isPending || !email}
                  className="px-12 py-6 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-xl disabled:opacity-50"
                >
                  {mutation.isPending ? 'Envoi en cours...' : 'Recevoir l\'ebook'}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="text-center py-16">
            <div className="h-24"></div>
            <h2 className="text-4xl font-bold text-green-600 mb-8">Merci !</h2>
            <p className="text-xl mb-12">Votre ebook est prêt.<br />Vous pouvez le télécharger maintenant.</p>
            <a 
              href={downloadLink || '#'} 
              className="inline-block bg-green-600 hover:bg-green-700 text-white px-12 py-6 rounded-xl font-bold text-2xl"
            >
              Télécharger l'ebook
            </a>
            <p className="text-gray-600 mt-8">Le lien a aussi été envoyé par email.</p>
            <button 
              onClick={handleClose}
              className="modal-cancel-btn mt-8"
            >
              Revenir au site
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
