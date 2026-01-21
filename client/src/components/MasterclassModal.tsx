import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { trpc } from '@/lib/trpc';
import { getZonedParts } from '@shared/timezone';
import '@/styles/masterclass-modal.css';

const formSchema = z.object({
  firstName: z.string().min(1, 'Prénom obligatoire'),
  lastName: z.string().min(1, 'Nom obligatoire'),
  phone: z.string().optional(),
  email: z.string().email('Email invalide'),
  companyType: z.string().optional(),
  masterclassDate: z.string().optional(), // Rendu optionnel car pas toujours affiché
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
  
  // Récupérer toutes les masterclasses
  const { data: masterclassesData } = trpc.masterclass.getMasterclasses.useQuery();
  
  // Filtrer les masterclasses futures et visibles
  const futureMasterclasses = useMemo(() => {
    if (!masterclassesData) return [];
    const now = new Date();
    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    
    return masterclassesData
      .filter(mc => mc.visible && mc.date)
      .filter(mc => {
        const mcDate = new Date(mc.date);
        return mcDate > now;
      })
      .map(mc => {
        const parts = getZonedParts(new Date(mc.date), userTimezone);
        const formattedDate = new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute)
          .toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        return {
          id: mc.id,
          title: mc.title,
          date: formattedDate,
          rawDate: mc.date,
        };
      })
      .sort((a, b) => new Date(a.rawDate).getTime() - new Date(b.rawDate).getTime());
  }, [masterclassesData]);

  const createCheckoutMutation = trpc.masterclass.createCheckoutSession.useMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormData) => {
    console.log('[MasterclassModal] onSubmit appelé avec:', data);
    console.log('[MasterclassModal] masterclassId:', masterclassId);
    console.log('[MasterclassModal] selectedDate:', selectedDate);
    console.log('[MasterclassModal] masterclassDate prop:', masterclassDate);
    
    // Utiliser selectedDate ou masterclassDate comme fallback
    const finalDate = selectedDate || masterclassDate;
    
    if (!finalDate) {
      alert('Veuillez sélectionner une date');
      return;
    }
    
    setLoading(true);
    console.log('[MasterclassModal] Envoi de la requête Stripe...');
    
    try {
      const result = await createCheckoutMutation.mutateAsync({
        masterclassId,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone || '',
        email: data.email,
        companyType: data.companyType || '',
        masterclassDate: finalDate,
      });
      
      console.log('[MasterclassModal] Réponse Stripe:', result);
      
      if (result.url) {
        console.log('[MasterclassModal] Redirection vers:', result.url);
        window.location.href = result.url;
      } else {
        console.error('[MasterclassModal] Pas d\'URL dans la réponse');
        alert('Erreur: Impossible de créer la session de paiement');
        setLoading(false);
      }
    } catch (error: any) {
      console.error('[MasterclassModal] Erreur:', error);
      alert(`Erreur: ${error.message || 'Erreur lors du paiement. Veuillez réessayer.'}`);
      setLoading(false);
    }
  };

  const onError = (errors: any) => {
    console.log('[MasterclassModal] Erreurs de validation:', errors);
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
          <form onSubmit={handleSubmit(onSubmit, onError)}>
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

            {masterclassId === 1 && futureMasterclasses.length > 0 && (
              <>
                <label>Date de la masterclass *</label>
                <select
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    fontSize: '14px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    backgroundColor: '#fff',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">Sélectionnez une date</option>
                  {futureMasterclasses.map((mc) => (
                    <option key={mc.id} value={mc.date}>
                      {mc.date}
                    </option>
                  ))}
                </select>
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
