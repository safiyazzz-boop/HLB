import { useMemo, useState } from 'react';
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

  const { data } = trpc.masterclass.getMasterclasses.useQuery();
  const checkout = trpc.masterclass.createCheckoutSession.useMutation();

  const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const mc = useMemo(() => (data ?? []).find((m: any) => m.id === masterclassId), [data, masterclassId]);
  const sessions = useMemo(() => (mc?.sessions ?? []), [mc]);

  const options = useMemo(() => {
    return sessions.map((s: any) => {
      const parts = getZonedParts(new Date(s.startAtUtc), userTz);
      const formatted = new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute)
        .toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

      return { id: s.id, label: formatted, raw: s.startAtUtc };
    });
  }, [sessions, userTz]);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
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
        phone: form.phone || '',
        email: form.email,
        companyType: form.companyType || '',
      });
      if (res.url) window.location.href = res.url;
      else alert('Erreur: impossible de créer le paiement');
    } catch (e: any) {
      alert(e?.message || 'Erreur lors du paiement');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;
  if (!mc) return null;

  return (
    <div className="masterclass-modal-overlay">
      <div className="masterclass-modal-content">
        <div className="masterclass-modal-header">
          <button onClick={onClose} className="masterclass-modal-close-btn">✕</button>
          <h2>{mc.title}</h2>
          {mc.subtitle && <p className="date">{mc.subtitle}</p>}
          <p className="price">{mc.priceHt}€ HT (≈ {(Number(mc.priceHt) * 1.085).toFixed(2)}€ TTC)</p>
        </div>

        <div className="masterclass-modal-body">
          <form onSubmit={handleSubmit(onSubmit)}>
            <label>Prénom *</label>
            <input {...register('firstName')} />
            {errors.firstName && <p style={{ color: 'red', fontSize: 14 }}>{errors.firstName.message}</p>}

            <label>Nom *</label>
            <input {...register('lastName')} />
            {errors.lastName && <p style={{ color: 'red', fontSize: 14 }}>{errors.lastName.message}</p>}

            <label>Téléphone</label>
            <input {...register('phone')} />

            <label>Email *</label>
            <input type="email" {...register('email')} />
            {errors.email && <p style={{ color: 'red', fontSize: 14 }}>{errors.email.message}</p>}

            <label>Type de société</label>
            <input {...register('companyType')} />

            <label>Date de la masterclass *</label>
            <select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value ? Number(e.target.value) : '')}
              style={{ width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 4 }}
            >
              <option value="">Sélectionnez une date</option>
              {options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>

            <div className="masterclass-modal-footer" style={{ flexDirection: 'column' }}>
              <button type="submit" disabled={loading} className="masterclass-btn-pay">
                {loading ? 'Chargement…' : 'Payer'}
              </button>
              <button type="button" onClick={onClose} className="masterclass-btn-cancel">Annuler</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
