import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { trpc } from '../lib/trpc';
import { formatInTimeZone } from 'date-fns-tz';
import './modal.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const formSchema = z.object({
  firstName: z.string().min(1, 'Prénom requis'),
  lastName: z.string().min(1, 'Nom requis'),
  email: z.string().email('Email invalide'),
  phone: z.string().min(1, 'Téléphone requis'),
  subject: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

const CalendarModal = ({ isOpen, onClose }: Props) => {
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);

  const martiniqueTZ = 'America/Martinique';

  const { data: datesData, isLoading: datesLoading } = trpc.appointment.getAvailableDates.useQuery(
    undefined,
    { enabled: isOpen && step === 1 }
  );

  const { data: slotsData, isLoading: slotsLoading } = trpc.appointment.getAvailableSlots.useQuery(
    { date: selectedDate! },
    { enabled: !!selectedDate && step === 2 }
  );

  const bookMutation = trpc.appointment.book.useMutation({
    onSuccess: () => setStep(4),
    onError: (error) => alert(error.message || 'Erreur lors de la réservation'),
  });

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data: FormData) => {
    if (!selectedSlotId) {
      alert('Veuillez sélectionner un créneau horaire.');
      return;
    }
    bookMutation.mutate({
      slotId: selectedSlotId,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      subject: data.subject,
    });
  };

  const resetAndClose = () => {
    setStep(1);
    setSelectedDate(null);
    setSelectedSlotId(null);
    reset();
    onClose();
  };

  if (!isOpen) return null;

  const filteredDates = datesData?.dates.filter((date: string) => {
    const day = new Date(date).getDay();
    return [1, 2, 4, 5].includes(day);
  }) || [];

  return (
    <div className="modal">
      <div className="modal-header">
        Prendre un rendez-vous
        <button className="close-btn" onClick={resetAndClose}>×</button>
      </div>

      <div className={`modal-body step-${step}`}>
        {step === 1 && (
          <>
            <h2>Sélection de date</h2>
            {datesLoading ? <p className="info-message">Chargement des dates disponibles...</p> : null}
            {filteredDates.length > 0 ? (
              <ul>
                {filteredDates.map((date: string) => (
                  <li key={date} onClick={() => {
                    setSelectedDate(date);
                    setSelectedSlotId(null);
                    setStep(2);
                  }}>
                    {new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="info-message">Aucune disponibilité pour le moment.<br /><strong>De nouveaux créneaux seront ajoutés bientôt.</strong></p>
            )}
            <div className="button-group">
              <button className="btn btn-cancel" onClick={resetAndClose}>Annuler</button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2>Sélection de créneau</h2>
            <p className="selected-date">
              {new Date(selectedDate!).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            {slotsLoading ? <p className="info-message">Chargement des horaires...</p> : null}
            {slotsData && slotsData.slots && slotsData.slots.length > 0 ? (
              <ul>
                {slotsData.slots.map((slot: any) => {
                  const startLocal = formatInTimeZone(new Date(slot.startTime), martiniqueTZ, 'HH:mm');
                  const endLocal = formatInTimeZone(new Date(slot.endTime), martiniqueTZ, 'HH:mm');
                  return (
                    <li key={slot.id} onClick={() => setSelectedSlotId(slot.id)} className={selectedSlotId === slot.id ? 'selected' : ''}>
                      {startLocal} – {endLocal}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="info-message">Aucun créneau disponible ce jour.<br />Veuillez choisir une autre date.</p>
            )}
            <div className="button-group">
              <button className="btn btn-back" onClick={() => setStep(1)}>Retour</button>
              <button className="btn btn-cancel" onClick={resetAndClose}>Annuler</button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2>Vos coordonnées</h2>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="name-group">
                <div>
                  <label>Prénom *</label>
                  <input {...register('firstName')} />
                  {errors.firstName && <p className="error">{errors.firstName.message}</p>}
                </div>
                <div>
                  <label>Nom *</label>
                  <input {...register('lastName')} />
                  {errors.lastName && <p className="error">{errors.lastName.message}</p>}
                </div>
              </div>
              <div>
                <label>Email *</label>
                <input type="email" {...register('email')} />
                {errors.email && <p className="error">{errors.email.message}</p>}
              </div>
              <div>
                <label>Téléphone *</label>
                <input {...register('phone')} />
                {errors.phone && <p className="error">{errors.phone.message}</p>}
              </div>
              <div>
                <label>Sujet (optionnel)</label>
                <textarea {...register('subject')} />
              </div>
              <div className="button-group">
                <button type="button" className="btn btn-back" onClick={() => setStep(2)}>Retour</button>
                <button type="submit" className="btn btn-primary" disabled={bookMutation.isPending}>
                  {bookMutation.isPending ? 'Envoi...' : 'Confirmer'}
                </button>
              </div>
            </form>
          </>
        )}

        {step === 4 && selectedSlotId && slotsData?.slots && (
          <>
            <h2>Votre réservation a été confirmée !</h2>
            <p>Date : {new Date(selectedDate!).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}</p>
            {(() => {
              const selected = slotsData.slots.find((s: any) => s.id === selectedSlotId);
              if (selected) {
                const startLocal = formatInTimeZone(new Date(selected.startTime), martiniqueTZ, 'HH:mm');
                return <p>Heure : {startLocal}</p>;
              }
              return null;
            })()}
            <p>Je vais personnellement vous envoyer le lien de paiement sécurisé dans les prochaines heures.</p>
            <p>Un lien de visio vous sera également envoyé pour la réunion.</p>
            <div className="button-group">
              <button className="btn" style={{ background: 'var(--accent-green)' }} onClick={resetAndClose}>
                Retourner au site
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CalendarModal;
