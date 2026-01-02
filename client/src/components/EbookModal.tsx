import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import './modal.css';

interface EbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  ebookId: number;
  ebookTitle: string;
}

const EbookModal: React.FC<EbookModalProps> = ({ isOpen, onClose, ebookId, ebookTitle }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const ebookDownloadMutation = trpc.ebook.ebookDownload.useMutation({
    onSuccess: () => {
      alert('Ebook envoyé par email ! Vérifiez votre boîte de réception.');
      setEmail('');
      onClose();
    },
    onError: (error) => {
      alert(`Erreur : ${error.message}`);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await ebookDownloadMutation.mutateAsync({ email, ebookId });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ background: '#8DC63F' }}>
          Télécharger l'ebook
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <p className="mb-6">
            Ce guide propose une lecture structurée des différences réelles entre l'entreprise individuelle, l'EURL et la SASU.<br /><br />
            Il aborde les impacts concrets du statut sur la rémunération du dirigeant, les charges, la trésorerie et les marges de manœuvre à moyen terme.<br /><br />
            L'objectif n'est pas de recommander un statut universel, mais de rendre visibles des règles souvent implicites, afin de comprendre ce que chaque structure permet — et ce qu'elle limite — selon une situation donnée.<br /><br />
            Un support pour poser un cadre, comparer les options et disposer d'éléments factuels avant de décider.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Votre adresse email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="votre@email.com"
                disabled={isLoading}
              />
            </div>

            <p className="text-sm text-gray-600 mt-4">
              Nous ne partagerons jamais votre email avec des tiers.
            </p>

            <div className="button-group mt-8">
              <button type="button" className="btn btn-cancel" onClick={onClose} disabled={isLoading}>
                Fermer
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: '#8DC63F' }}
                disabled={isLoading}
              >
                {isLoading ? 'Envoi en cours...' : 'Recevoir l\'ebook'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EbookModal;
