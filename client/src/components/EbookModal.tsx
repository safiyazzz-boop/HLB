import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { trpc } from '@/lib/trpc';
import './modal.css';

const formSchema = z.object({
  email: z.string().email('Email invalide'),
});

type FormData = z.infer<typeof formSchema>;

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const EbookModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const ebookDownloadMutation = trpc.ebook.ebookDownload.useMutation();

  const onSubmit = async (data: FormData) => {
    try {
      setError(null);
      await ebookDownloadMutation.mutateAsync({ 
        email: data.email, 
        ebookId: 1 
      });
      setSuccess(true);
      setTimeout(() => {
        reset();
        setSuccess(false);
        onClose();
      }, 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ backgroundColor: '#8DC63F', color: 'white' }}>
          <h2 style={{ margin: 0 }}>Télécharger l'ebook</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {!success ? (
            <>
              <p className="text-base leading-relaxed mb-8">
                Ce guide propose une lecture structurée des différences réelles entre l'entreprise individuelle, l'EURL et la SASU.<br /><br />
                Il aborde les impacts concrets du statut sur la rémunération du dirigeant, les charges, la trésorerie et les marges de manœuvre à moyen terme.<br /><br />
                L'objectif n'est pas de recommander un statut universel, mais de rendre visibles des règles souvent implicites, afin de comprendre ce que chaque structure permet — et ce qu'elle limite — selon une situation donnée.<br /><br />
                Un support pour poser un cadre, comparer les options et disposer d'éléments factuels avant de décider.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Votre adresse email *</label>
                  <input
                    type="email"
                    {...register('email')}
                    placeholder="votre@email.com"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <p className="text-sm text-gray-600">
                  Nous ne partagerons jamais votre email avec des tiers.
                </p>

                <div className="flex gap-4 justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-3 rounded-lg border border-gray-300 hover:bg-gray-50"
                  >
                    Fermer
                  </button>
                  <button
                    type="submit"
                    disabled={ebookDownloadMutation.isPending}
                    style={{ backgroundColor: '#8DC63F' }}
                    className="px-6 py-3 rounded-lg text-white font-medium hover:opacity-90 disabled:opacity-50"
                  >
                    {ebookDownloadMutation.isPending ? 'Envoi...' : 'Recevoir l\'ebook'}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="text-center py-12">
              <h3 className="text-2xl font-semibold mb-4">Merci !</h3>
              <p className="text-lg text-gray-700">
                L'ebook vous a été envoyé par email.<br />
                Vérifiez votre boîte de réception (et vos spams).
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EbookModal;
