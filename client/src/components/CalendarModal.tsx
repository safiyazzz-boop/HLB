import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { trpc } from '@/lib/trpc';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import './Modal.css';

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Helper pour créer une clé de jour YYYY-MM-DD
const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Helper pour recréer une date locale à partir d'une clé YYYY-MM-DD
const fromDayKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export function CalendarModal({ isOpen, onClose }: CalendarModalProps) {
  const [step, setStep] = useState<'date' | 'slot' | 'form' | 'confirmation'>('date');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
  });

  // Calculer la plage de dates (30 jours)
  const from = new Date();
  from.setHours(0, 0, 0, 0);

  const to = new Date(from);
  to.setDate(to.getDate() + 30);

  // Récupérer tous les créneaux pour les 30 prochains jours
  const { data: slots = [], isLoading: slotsLoading } = trpc.appointment.getSlotsInRange.useQuery({
    from: from.toISOString(),
    to: to.toISOString(),
  });

  // Réserver un créneau
  const bookMutation = trpc.appointment.bookSlot.useMutation();

  const handleDateSelect = (date: Date): void => {
    setSelectedDate(date);
    setStep('slot');
  };

  const handleSlotSelect = (slot: any): void => {
    setSelectedSlot(slot);
    setStep('form');
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!selectedSlot) return;

    try {
      // Capturer le fuseau horaire du visiteur
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      
      const result = await bookMutation.mutateAsync({
        slotId: selectedSlot.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        timezone,
      });
      if (result.success) {
        setStep('confirmation');
      }
    } catch (error) {
      console.error('Erreur lors de la réservation:', error);
      alert('Erreur lors de la réservation. Veuillez réessayer.');
    }
  };

  const handleClose = (): void => {
    setStep('date');
    setSelectedDate(null);
    setSelectedSlot(null);
    setFormData({ name: '', email: '', phone: '', subject: '' });
    onClose();
  };

  // Construire les jours "actifs" (jours qui ont des créneaux)
  const availableDates = useMemo(() => {
    if (!slots || slots.length === 0) return [];

    const availableDayKeys = new Set(slots.map(s => dayKey(new Date(s.startTime))));
    return Array.from(availableDayKeys)
      .sort()
      .map(fromDayKey);
  }, [slots]);

  // Quand on clique un jour → afficher les heures de ce jour
  const selectedKey = selectedDate ? dayKey(selectedDate) : null;
  const daySlots = selectedKey
    ? slots.filter(s => dayKey(new Date(s.startTime)) === selectedKey)
    : [];

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Réservez votre rendez-vous exploratoire</h2>
        </div>
        <div className="modal-body">
          {/* Étape date */}
          {step === 'date' && (
            <>
              <h3>Sélectionnez une date</h3>
              {slotsLoading ? (
                <p style={{ textAlign: 'center', color: '#666', marginBottom: '32px' }}>Chargement des dates disponibles...</p>
              ) : availableDates.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', maxHeight: '300px', overflowY: 'auto', marginBottom: '32px' }}>
                  {availableDates.map(date => (
                    <button
                      key={dayKey(date)}
                      onClick={() => handleDateSelect(date)}
                      style={{
                        padding: '12px',
                        borderRadius: '12px',
                        border: selectedDate?.toDateString() === date.toDateString() ? '2px solid #00D4B5' : '2px solid #e0e0e0',
                        background: selectedDate?.toDateString() === date.toDateString() ? '#e8f9f7' : 'white',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500',
                        transition: 'all 0.3s',
                      }}
                    >
                      {format(date, 'd MMM', { locale: fr })}
                    </button>
                  ))}
                </div>
              ) : (
                <p style={{ textAlign: 'center', color: '#666', marginBottom: '32px' }}>Aucune date disponible pour le moment</p>
              )}
              <div className="modal-footer">
                <button onClick={handleClose} className="btn-secondary">Annuler</button>
                <button onClick={() => setStep('slot')} disabled={!selectedDate} className="btn-primary" style={{ opacity: !selectedDate ? 0.5 : 1 }}>
                  Continuer
                </button>
              </div>
            </>
          )}

          {/* Étape slot */}
          {step === 'slot' && (
            <>
              <h3>Sélectionnez un créneau</h3>
              {daySlots && daySlots.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '32px' }}>
                  {daySlots.map((slot: any) => (
                    <button
                      key={slot.id}
                      onClick={() => handleSlotSelect(slot)}
                      style={{
                        padding: '16px',
                        borderRadius: '12px',
                        border: selectedSlot?.id === slot.id ? '2px solid #00D4B5' : '2px solid #e0e0e0',
                        background: selectedSlot?.id === slot.id ? '#e8f9f7' : 'white',
                        cursor: 'pointer',
                        fontSize: '16px',
                        fontWeight: '500',
                        transition: 'all 0.3s',
                      }}
                    >
                      {format(new Date(slot.startTime), 'HH:mm', { locale: fr })}
                    </button>
                  ))}
                </div>
              ) : (
                <p style={{ textAlign: 'center', color: '#666', marginBottom: '32px' }}>Aucun créneau disponible pour cette date</p>
              )}
              <div className="modal-footer">
                <button onClick={() => setStep('date')} className="btn-secondary">Retour</button>
                <button onClick={() => setStep('form')} disabled={!selectedSlot} className="btn-primary" style={{ opacity: !selectedSlot ? 0.5 : 1 }}>
                  Continuer
                </button>
              </div>
            </>
          )}

          {/* Étape form */}
          {step === 'form' && (
            <form onSubmit={handleSubmit}>
              <h3>Vos informations</h3>
              <label>Prénom et nom *</label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleFormChange}
                placeholder="Prénom et nom"
                required
              />
              <label>Email *</label>
              <Input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleFormChange}
                placeholder="Email"
                required
              />
              <label>Téléphone (optionnel)</label>
              <Input
                name="phone"
                value={formData.phone}
                onChange={handleFormChange}
                placeholder="Téléphone"
              />
              <label>Sujet de votre rendez-vous (optionnel)</label>
              <Textarea
                name="subject"
                value={formData.subject}
                onChange={handleFormChange}
                placeholder="Sujet de votre rendez-vous"
              />
              <div className="modal-footer">
                <button type="button" onClick={() => setStep('slot')} className="btn-secondary">
                  Retour
                </button>
                <button type="submit" className="btn-primary">
                  Confirmer
                </button>
              </div>
            </form>
          )}

          {/* Étape confirmation */}
          {step === 'confirmation' && (
            <div className="confirmation">
              <h2>✓ Rendez-vous confirmé !</h2>
              <p>Votre rendez-vous a été réservé pour le <strong>{selectedSlot && format(new Date(selectedSlot.startTime), 'EEEE d MMMM yyyy à HH:mm', { locale: fr })}</strong>.</p>

              <p style={{ marginTop: '24px', fontSize: '18px', fontWeight: '600', color: '#0055A5' }}>Prochaines étapes :</p>
              <p>Je vous enverrai le lien de paiement dans les prochaines heures.<br />Dès réception du paiement, je vous transmettrai le lien Teams pour votre rendez-vous.</p>
              <button onClick={handleClose} className="btn-primary" style={{ marginTop: '32px' }}>
                Fermer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
