import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { trpc } from '../lib/trpc';
import '../styles/modal.css';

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

const CalendarModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null); // ← Nouveau state

  const { data: datesData, isLoading: datesLoading, refetch: refetchDates } = trpc.appointment.getAvailableDates.useQuery(
    { days: 30 },
    { enabled: isOpen && step === 1 }
  );

  // Forcer le rechargement des dates quand le modal s'ouvre
  React.useEffect(() => {
    if (isOpen && step === 1) {
      refetchDates();
    }
  }, [isOpen, step, refetchDates]);

  const { data: slotsData, isLoading: slotsLoading } = trpc.appointment.getAvailableSlots.useQuery(
    { date: selectedDate! },
    { enabled: !!selectedDate && step === 2 }
  );

  const bookMutation = trpc.appointment.book.useMutation({
    onSuccess: () => setStep(4),
    onError: (error) => alert(error.message || 'Une erreur est survenue. Veuillez réessayer.'),
  });

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data: FormData) => {
    if (!selectedSlotId) {
      alert('Veuillez sélectionner un créneau horaire avant de continuer.');
      return;
    }

    bookMutation.mutate({
      slotId: selectedSlotId, // ← Passage correct du slotId
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      subject: data.subject,
    });
  };

  const resetModal = () => {
    setStep(1);
    setSelectedDate(null);
    setSelectedSlotId(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={resetModal}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Prendre un rendez-vous</h2>
          <button className="close-btn" onClick={resetModal}>×</button>
        </div>

        <div className="modal-body">
          {/* ÉTAPE 1 : Sélection de date */}
          {step === 1 && (
            <>
              <h2>Sélection de date</h2>

              {datesLoading ? (
                <p className="info-message">
                  🔄 Recherche des prochaines dates disponibles...<br />
                  <small>Merci de patienter un instant.</small>
                </p>
              ) : datesData?.dates && datesData.dates.length > 0 ? (
                <ul>
                  {datesData.dates
                    .filter((date: string) => {
                      // Filtrer uniquement les jours ouverts : lundi (1), mardi (2), jeudi (4), vendredi (5)
                      const dayOfWeek = new Date(date).getDay();
                      return [1, 2, 4, 5].includes(dayOfWeek);
                    })
                    .map((date: string) => (
                    <li
                      key={date}
                      onClick={() => {
                        setSelectedDate(date);
                        setSelectedSlotId(null); // Réinitialise le créneau si on change de date
                        setStep(2);
                      }}
                    >
                      {new Date(date).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="info-message">
                  📅 Les prochaines disponibilités sont en cours de chargement.<br />
                  <strong>Merci de rafraîchir la page dans quelques instants</strong> ou de réessayer plus tard.<br />
                  <small>Nous ouvrons généralement de nouveaux créneaux régulièrement.</small>
                </p>
              )}

              <div className="button-group">
                <button className="btn btn-cancel" onClick={resetModal}>Annuler</button>
              </div>
            </>
          )}

          {/* ÉTAPE 2 : Sélection de créneau */}
          {step === 2 && (
            <>
              <h2>Sélection de créneau</h2>
              <p className="selected-date">
                {new Date(selectedDate!).toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>

              {slotsLoading ? (
                <p className="info-message">
                  🔄 Chargement des horaires disponibles...<br />
                  <small>Un instant svp.</small>
                </p>
              ) : slotsData?.slots.length > 0 ? (
                <ul>
                  {slotsData.slots.map((slot: any) => {
                    const start = new Date(slot.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
                    const end = new Date(slot.endTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
                    return (
                      <li
                        key={slot.id}
                        onClick={() => setSelectedSlotId(slot.id)} // ← Stocke l'ID ici
                        className={selectedSlotId === slot.id ? 'selected' : ''} // Style visuel du créneau sélectionné
                      >
                        {start} – {end}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="info-message">
                  😔 Aucun créneau disponible ce jour-là.<br />
                  <strong>Veuillez choisir une autre date</strong> parmi celles proposées.<br />
                  <small>De nouveaux horaires sont ajoutés régulièrement.</small>
                </p>
              )}

              <div className="button-group">
                <button className="btn btn-back" onClick={() => setStep(1)}>← Retour</button>
                <button 
                  className="btn btn-primary" 
                  onClick={() => {
                    if (!selectedSlotId) {
                      alert('Veuillez sélectionner un créneau horaire.');
                      return;
                    }
                    setStep(3);
                  }}
                >
                  Continuer
                </button>
                <button className="btn btn-cancel" onClick={resetModal}>Annuler</button>
              </div>
            </>
          )}

          {/* ÉTAPE 3 : Formulaire */}
          {step === 3 && selectedSlotId && (
            <>
              <h2>Vos coordonnées</h2>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="name-group">
                  <div className="form-group">
                    <label>Prénom</label>
                    <input placeholder="Prénom" {...register('firstName')} />
                    {errors.firstName && <p className="error">{errors.firstName.message}</p>}
                  </div>
                  <div className="form-group">
                    <label>Nom</label>
                    <input placeholder="Nom" {...register('lastName')} />
                    {errors.lastName && <p className="error">{errors.lastName.message}</p>}
                  </div>
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input placeholder="Email" {...register('email')} />
                  {errors.email && <p className="error">{errors.email.message}</p>}
                </div>
                <div className="form-group">
                  <label>Téléphone</label>
                  <input placeholder="Téléphone" {...register('phone')} />
                  {errors.phone && <p className="error">{errors.phone.message}</p>}
                </div>
                <div className="form-group">
                  <label>Sujet (optionnel)</label>
                  <textarea placeholder="Sujet" {...register('subject')} />
                </div>
                <div className="button-group">
                  <button type="button" className="btn btn-back" onClick={() => setStep(2)}>Retour</button>
                  <div>
                    <button type="button" className="btn btn-cancel" onClick={resetModal} style={{ marginRight: '8px' }}>Annuler</button>
                    <button type="submit" className="btn btn-primary" disabled={bookMutation.isPending}>
                      {bookMutation.isPending ? 'Réservation en cours...' : 'Confirmer'}
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}

          {/* ÉTAPE 4 : Confirmation */}
          {step === 4 && selectedSlotId && slotsData?.slots && (
            <>
              <h2>Votre réservation a été confirmée !</h2>
              <p>Date : {new Date(selectedDate!).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}</p>
              <p>Heure : {slotsData.slots.find((s: any) => s.id === selectedSlotId)
                ? new Date(slotsData.slots.find((s: any) => s.id === selectedSlotId).startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                : ''}</p>
              <p>Je vais personnellement vous envoyer le lien de paiement sécurisé dans les prochaines heures.</p>
              <p>Un lien de visio vous sera également envoyé pour la réunion.</p>
              <div className="button-group">
                <button className="btn btn-primary" onClick={resetModal}>Retourner au site</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarModal;
export { CalendarModal };
