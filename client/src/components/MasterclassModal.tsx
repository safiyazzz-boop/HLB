import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { trpc } from '@/lib/trpc';
import '@/styles/masterclass-modal.css';

const formSchema = z.object({
  firstName: z.string().min(1, 'Prénom obligatoire'),
  lastName: z.string().min(1, 'Nom obligatoire'),
  phone: z.string().optional(),
  email: z.string().email('Email invalide'),
  companyType: z.string().optional(),
  masterclassDate: z.string().min(1, 'Veuillez sélectionner une date'),
});

type FormData = z.infer<typeof formSchema>;

interface MasterclassModalProps {
  isOpen: boolean;
  onClose: () => void;
  masterclassId: number;
  masterclassTitle: string;
  masterclassDate: string;
}

export function MasterclassModal({
  isOpen,
  onClose,
  masterclassId,
  masterclassTitle,
  masterclassDate,
}: MasterclassModalProps) {
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(masterclassDate);

  const createCheckoutMutation = trpc.masterclass.createCheckoutSession.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error) => {
      alert(`Erreur: ${error.message}`);
      setLoading(false);
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormData) => {
    if (masterclassId === 1 && !selectedDate) {
      alert('Veuillez sélectionner une date');
      return;
    }
    setLoading(true);
    createCheckoutMutation.mutate({
      masterclassId,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone || '',
      email: data.email,
      companyType: data.companyType || '',
      masterclassDate: selectedDate || masterclassDate,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="masterclass-modal-overlay">
      <div className="masterclass-modal-content">
        <div className="masterclass-modal-header">
          <button
            onClick={onClose}
            className="masterclass-modal-close-btn"
          >
            ✕
          </button>
          <h2>{masterclassTitle}</h2>
          <p className="date">{selectedDate || masterclassDate}</p>
          <p className="price">49€ HT (53,17€ TTC)</p>
        </div>
        <div className="masterclass-modal-body">
          <form onSubmit={handleSubmit(onSubmit)}>
            <label>Prénom *</label>
            <input {...register('firstName')} placeholder="Votre prénom" />
            {errors.firstName && <p style={{ color: 'red', fontSize: '14px' }}>{errors.firstName.message}</p>}

            <label>Nom *</label>
            <input {...register('lastName')} placeholder="Votre nom" />
            {errors.lastName && <p style={{ color: 'red', fontSize: '14px' }}>{errors.lastName.message}</p>}

            <label>Téléphone</label>
            <input {...register('phone')} placeholder="+33 7 XX XX XX XX" />

            <label>Email *</label>
            <input {...register('email')} type="email" placeholder="votre@email.com" />
            {errors.email && <p style={{ color: 'red', fontSize: '14px' }}>{errors.email.message}</p>}

            <label>Type de société</label>
            <input {...register('companyType')} placeholder="Ex: SARL, SASU, EI..." />

            {masterclassId === 1 && (
              <>
                <label>Date de la masterclass *</label>
                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedDate('Dimanche 11 janvier 2026 · 10h00 (UTC-4, heure de Martinique)')}
                    style={{
                      flex: 1,
                      padding: '12px',
                      fontSize: '14px',
                      border: selectedDate === 'Dimanche 11 janvier 2026 · 10h00 (UTC-4, heure de Martinique)' ? '2px solid #f39a00' : '1px solid #ddd',
                      borderRadius: '4px',
                      backgroundColor: selectedDate === 'Dimanche 11 janvier 2026 · 10h00 (UTC-4, heure de Martinique)' ? '#fff9f0' : '#fff',
                      cursor: 'pointer',
                      fontWeight: selectedDate === 'Dimanche 11 janvier 2026 · 10h00 (UTC-4, heure de Martinique)' ? 'bold' : 'normal',
                      color: selectedDate === 'Dimanche 11 janvier 2026 · 10h00 (UTC-4, heure de Martinique)' ? '#f39a00' : '#333',
                    }}
                  >
                    11 Janvier 2025
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDate('Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)')}
                    style={{
                      flex: 1,
                      padding: '12px',
                      fontSize: '14px',
                      border: selectedDate === 'Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)' ? '2px solid #f39a00' : '1px solid #ddd',
                      borderRadius: '4px',
                      backgroundColor: selectedDate === 'Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)' ? '#fff9f0' : '#fff',
                      cursor: 'pointer',
                      fontWeight: selectedDate === 'Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)' ? 'bold' : 'normal',
                      color: selectedDate === 'Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)' ? '#f39a00' : '#333',
                    }}
                  >
                    18 Janvier 2025
                  </button>
                </div>
              </>
            )}

            <div className="masterclass-modal-footer" style={{ flexDirection: 'column' }}>
              <button type="submit" disabled={loading} className="masterclass-btn-pay">
                {loading ? 'Chargement...' : 'Payer 53,17€ TTC'}
              </button>
              <button type="button" onClick={onClose} className="masterclass-btn-cancel">
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
