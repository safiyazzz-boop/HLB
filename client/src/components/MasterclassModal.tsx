import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import '../styles/modal.css'; // Même CSS que CalendarModal pour l'harmonie

interface Props {
  isOpen: boolean;
  onClose: () => void;
  masterclassTitle: string;
  masterclassDate: string;
}

const formSchema = z.object({
  firstName: z.string().min(1, 'Prénom requis'),
  lastName: z.string().min(1, 'Nom requis'),
  email: z.string().email('Email invalide'),
  phone: z.string().min(1, 'Téléphone requis'),
  companyName: z.string().min(1, 'Nom de l\'entreprise requis'),
  companyType: z.string().min(1, 'Type d\'entreprise requis'),
});

type FormData = z.infer<typeof formSchema>;

const MasterclassModal: React.FC<Props> = ({ isOpen, onClose, masterclassTitle, masterclassDate }) => {
  const [step, setStep] = useState(1);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data: FormData) => {
    // Ici tu appelleras ton endpoint backend pour enregistrer la pré-inscription
    console.log('Pré-inscription masterclass :', data);
    setStep(2);
  };

  const resetAndClose = () => {
    setStep(1);
    reset();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          {masterclassTitle}
          <button className="close-btn" onClick={resetAndClose}>×</button>
        </div>

        <div className="modal-body">
          {step === 1 && (
            <>
              <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>S'inscrire et payer</h2>

              <p style={{ fontSize: '14px', lineHeight: '1.6', marginBottom: '24px' }}>
                Beaucoup d'entrepreneurs démarrent avec un statut « par défaut ».<br />
                Puis passent des années à subir leur rémunération, leur trésorerie et leurs charges.<br /><br />
                Cette masterclass vous aide à comprendre ce que chaque statut permet réellement — et surtout ce qu'il limite — afin de reprendre le contrôle dès maintenant, sans attendre « plus tard ».
              </p>

              <div style={{ background: '#003366', color: 'white', borderRadius: '16px', padding: '24px', marginBottom: '24px', position: 'relative' }}>
                <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Prix HT</p>
                <p style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '16px' }}>49€</p>
                <p style={{ fontSize: '12px', opacity: 0.9, marginBottom: '8px' }}>TVA (8.5%)<br />4.17€</p>
                <p style={{ fontSize: '16px', fontWeight: '600', marginTop: '16px' }}>Total TTC<br />53.16€</p>
                <div style={{ position: 'absolute', top: '24px', right: '24px', width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg style={{ width: '24px', height: '24px', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>

              <div style={{ background: '#f3f4f6', borderRadius: '12px', padding: '16px', marginBottom: '24px' }}>
                <p style={{ fontSize: '14px' }}>
                  <strong>Important :</strong> Après le paiement, vous recevrez automatiquement par email le lien de connexion à la masterclass en visio (Teams).
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Vos informations</h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <input placeholder="Prénom *" {...register('firstName')} style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                    {errors.firstName && <p style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{errors.firstName.message}</p>}
                  </div>
                  <div>
                    <input placeholder="Nom *" {...register('lastName')} style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                    {errors.lastName && <p style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{errors.lastName.message}</p>}
                  </div>
                </div>

                <input placeholder="Email *" type="email" {...register('email')} style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                {errors.email && <p style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{errors.email.message}</p>}

                <input placeholder="Téléphone *" {...register('phone')} style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                {errors.phone && <p style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{errors.phone.message}</p>}

                <input placeholder="Nom de votre entreprise *" {...register('companyName')} style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }} />
                {errors.companyName && <p style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{errors.companyName.message}</p>}

                <select {...register('companyType')} style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}>
                  <option value="">Sélectionnez votre type d'entreprise *</option>
                  <option>Entreprise Individuelle</option>
                  <option>EURL</option>
                  <option>SARL</option>
                  <option>SASU</option>
                  <option>SAS</option>
                  <option>Autre</option>
                </select>
                {errors.companyType && <p style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{errors.companyType.message}</p>}

                <div className="button-group" style={{ marginTop: '32px' }}>
                  <button type="button" className="btn btn-cancel" onClick={resetAndClose}>
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-primary">
                    S'inscrire et payer
                  </button>
                </div>
              </form>
            </>
          )}

          {step === 2 && (
            <>
              <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>Pré-inscription confirmée !</h2>
              <p style={{ textAlign: 'center', fontSize: '16px', marginBottom: '32px' }}>
                Merci pour votre inscription à la masterclass<br />
                <strong>{masterclassTitle}</strong><br />
                le <strong>{masterclassDate}</strong>
              </p>
              <p style={{ textAlign: 'center', marginBottom: '32px' }}>
                Je vais personnellement vous envoyer le lien de paiement sécurisé dans les prochaines heures.<br />
                Vous recevrez ensuite automatiquement le lien Teams pour la visio.
              </p>
              <div className="button-group">
                <button className="btn" style={{ background: '#8DC63F' }} onClick={resetAndClose}>
                  Retourner au site
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MasterclassModal;
