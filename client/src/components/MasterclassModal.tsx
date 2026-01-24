import { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { trpc } from '@/lib/trpc';
import { getZonedParts } from '@shared/timezone';
import '@/styles/masterclass-modal.css';

const formSchema = z.object({
  firstName: z.string().min(1, 'Prénom obligatoire'),
  lastName: z.string().min(1, 'Nom obligatoire'),
  email: z.string().email('Email invalide'),
});

type FormData = z.infer<typeof formSchema>;

interface MasterclassModalProps {
  isOpen: boolean;
  onClose: () => void;
  masterclassId: number;
}

export function MasterclassModal({ isOpen, onClose, masterclassId }: MasterclassModalProps) {
  const [loading, setLoading] = useState(false);

  const { data, isLoading } = trpc.masterclass.listVisible.useQuery();
  const checkout = trpc.payments.createMasterclassCheckout.useMutation();

  // Get user's timezone for proper display
  const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const mc = useMemo(() => (data ?? []).find((m) => m.id === masterclassId), [data, masterclassId]);
  const sessions = useMemo(() => (mc?.sessions ?? []), [mc]);
  
  // Get the first (and only) session
  const session = sessions.length > 0 ? sessions[0] : null;
  
  // Format the session date/time
  const sessionDisplay = useMemo(() => {
    if (!session) return null;
    
    const raw = session.startAtUtc;
    const parts = getZonedParts(new Date(raw), userTz);
    
    const tempDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
    const dayName = tempDate.toLocaleDateString('fr-FR', { weekday: 'long' });
    const monthNames = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    
    return `${dayName} ${parts.day} ${monthNames[parts.month - 1]} ${parts.year} à ${String(parts.hour).padStart(2, '0')}h${String(parts.minute).padStart(2, '0')}`;
  }, [session, userTz]);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
    },
  });

  const onSubmit = async (form: FormData) => {
    if (!session) {
      alert('Erreur: session non trouvée');
      return;
    }
    setLoading(true);
    try {
      const res = await checkout.mutateAsync({
        masterclassId,
        sessionId: session.id,
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
      });
      if (res.url) window.location.href = res.url;
      else alert('Erreur: impossible de créer le paiement');
    } catch (e: any) {
      alert(e?.message || 'Erreur lors du paiement');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  // En cours de chargement
  if (isLoading) {
    return (
      <div className="masterclass-modal-overlay">
        <div className="masterclass-modal-content">
          <div className="masterclass-modal-header">
            <button onClick={onClose} className="masterclass-modal-close-btn">✕</button>
            <h2>Chargement...</h2>
          </div>
        </div>
      </div>
    );
  }

  // Données chargées mais masterclass non trouvée
  if (!mc || !session) {
    return (
      <div className="masterclass-modal-overlay">
        <div className="masterclass-modal-content">
          <div className="masterclass-modal-header">
            <button onClick={onClose} className="masterclass-modal-close-btn">✕</button>
            <h2>Masterclass non trouvée</h2>
            <p className="date">Veuillez réessayer</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="masterclass-modal-overlay">
      <div className="masterclass-modal-content">
        <div className="masterclass-modal-header">
          <button onClick={onClose} className="masterclass-modal-close-btn">✕</button>
          <h2>{mc.title}</h2>
          {mc && <p className="price">{(mc.priceCents / 100).toFixed(2)}€ HT<br/><span style={{fontSize: '0.85em', opacity: 0.8}}>+ 8,5% TVA</span></p>}
          {mc.subtitle && <p className="date"><span style={{ marginRight: '8px' }}>📅</span>{mc.subtitle}</p>}
        </div>

        <div className="masterclass-modal-body">
          {mc?.description && (
            <div className="masterclass-description" style={{ marginBottom: '24px', lineHeight: '1.6', fontSize: '14px', color: '#333', whiteSpace: 'pre-wrap' }}>
              {mc.description}
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e0e0e0' }}>
              <label style={{ marginTop: '16px', display: 'block' }}>Prénom *</label>
              <input {...register('firstName')} />
              {errors.firstName && <p style={{ color: 'red', fontSize: 14 }}>{errors.firstName.message}</p>}

              <label>Nom *</label>
              <input {...register('lastName')} />
              {errors.lastName && <p style={{ color: 'red', fontSize: 14 }}>{errors.lastName.message}</p>}

              <label>Email *</label>
              <input type="email" {...register('email')} />
              {errors.email && <p style={{ color: 'red', fontSize: 14 }}>{errors.email.message}</p>}

              <label>Date de la masterclass *</label>
              <div style={{ padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '8px', marginBottom: '16px', fontWeight: '500' }}>
                {sessionDisplay}
              </div>

              <button type="submit" disabled={loading} style={{ marginTop: '16px', width: '100%', padding: '12px', backgroundColor: '#0055A5', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                {loading ? 'Chargement...' : 'Procéder au paiement'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
