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
  const [selectedSessionId, setSelectedSessionId] = useState<number | ''>('');
  const [sessionIdSet, setSessionIdSet] = useState(false);

  const { data, isLoading } = trpc.masterclass.listVisible.useQuery();
  const checkout = trpc.payments.createMasterclassCheckout.useMutation();

  // Get user's timezone for proper display
  const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const mc = useMemo(() => (data ?? []).find((m) => m.id === masterclassId), [data, masterclassId]);
  const sessions = useMemo(() => (mc?.sessions ?? []), [mc]);

  const options = useMemo(() => {
    return sessions.map((s: any) => {
      const raw = s.startAtUtc ?? s.start_at_utc;
      console.log('DEBUG - raw start_at_utc from API/db:', raw);
      console.log('DEBUG - new Date(raw).toISOString():', new Date(raw).toISOString());
      console.log('DEBUG - Intl tz:', userTz);
      
      const parts = getZonedParts(new Date(raw), userTz);
      console.log('DEBUG - parts:', parts);
      
      // Format using the parts directly to avoid double-conversion
      // Create a temporary date just for getting day name (use UTC to avoid local timezone)
      const tempDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
      const dayName = tempDate.toLocaleDateString('fr-FR', { weekday: 'long' });
      // Use month name from parts
      const monthNames = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
      const formatted = `${dayName} ${parts.day} ${monthNames[parts.month - 1]} ${parts.year} à ${String(parts.hour).padStart(2, '0')}h${String(parts.minute).padStart(2, '0')}`;
      
      console.log('DEBUG - formatted dropdown label:', formatted);

      return { id: s.id, label: formatted, raw: raw };
    });
  }, [sessions, userTz]);

  // Select first session by default
  useEffect(() => {
    if (options.length > 0 && !sessionIdSet) {
      setSelectedSessionId(options[0].id);
      setSessionIdSet(true);
    }
  }, [options, sessionIdSet]);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
    },
  });

  const onSubmit = async (form: FormData) => {
    if (!selectedSessionId) {
      alert('Veuillez sélectionner une date');
      return;
    }
    setLoading(true);
    try {
      const res = await checkout.mutateAsync({
        masterclassId,
        sessionId: Number(selectedSessionId),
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
    setSessionIdSet(false);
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
  if (!mc) {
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
              <select
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">-- Sélectionner une date --</option>
                {options.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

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
