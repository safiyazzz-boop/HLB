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
  firstName: z.string().min(1, 'Requis'),
  lastName: z.string().min(1, 'Requis'),
  email: z.string().email('Email invalide'),
  phone: z.string().min(1, 'Requis'),
  subject: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

const CalendarModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<{ id: number; startTime: string; endTime: string } | null>(null);
  const [confirmation, setConfirmation] = useState<{ date: string; time: string } | null>(null);

  const { data: dates } = trpc.appointment.getAvailableDates.useQuery(undefined, { enabled: step === 1 });
  const { data: slots } = trpc.appointment.getAvailableSlots.useQuery(
    { date: selectedDate! },
    { enabled: step === 2 && !!selectedDate }
  );
  const bookMutation = trpc.appointment.book.useMutation({
    onSuccess: () => {
      setStep(4);
      setConfirmation({
        date: new Date(selectedDate!).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        time: selectedSlot!.startTime,
      });
    },
    onError: (error) => alert(error.message),
  });

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data: FormData) => {
    bookMutation.mutate({
      slotId: selectedSlot!.id,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      subject: data.subject,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Prendre un rendez-vous</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {step === 1 && (
            <div className="step-1">
              <h2>Sélection de date</h2>
              <ul>
                {dates?.dates.map((date: string) => (
                  <li key={date} onClick={() => { setSelectedDate(date); setStep(2); }}>
                    {new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </li>
                ))}
              </ul>
              <div className="button-group">
                <button className="btn btn-cancel" onClick={onClose}>Annuler</button>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="step-2">
              <h2>Sélection de créneau</h2>
              <ul>
                {slots?.slots.map((slot: any) => (
                  <li key={slot.id} onClick={() => { setSelectedSlot(slot); setStep(3); }}>
                    {slot.startTime} - {slot.endTime}
                  </li>
                ))}
              </ul>
              <div className="button-group">
                <button className="btn btn-back" onClick={() => setStep(1)}>Retour</button>
                <button className="btn btn-cancel" onClick={onClose}>Annuler</button>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="step-3">
              <h2>Formulaire</h2>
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
                    <button type="button" className="btn btn-cancel" onClick={onClose} style={{ marginRight: '8px' }}>Annuler</button>
                    <button type="submit" className="btn btn-primary">Confirmer</button>
                  </div>
                </div>
              </form>
            </div>
          )}
          {step === 4 && confirmation && (
            <div className="step-4">
              <h2>Votre réservation a été confirmée !</h2>
              <p><strong>Date :</strong> {confirmation.date}</p>
              <p><strong>Heure :</strong> {confirmation.time}</p>
              <p>Je vais personnellement vous envoyer le lien de paiement sécurisé dans les prochaines heures.</p>
              <p>Un lien de visio vous sera également envoyé pour la réunion.</p>
              <button className="btn btn-primary" onClick={() => { onClose(); setStep(1); }}>Retourner au site</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarModal;
export { CalendarModal };
