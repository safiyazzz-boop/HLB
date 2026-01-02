import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import './modal.css';

const formSchema = z.object({
  name: z.string().min(1, 'Nom requis'),
  phone: z.string(),
  email: z.string().email('Email invalide'),
  message: z.string().min(1, 'Message requis'),
});

type FormData = z.infer<typeof formSchema>;

const ContactModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data: FormData) => {
    // Envoi email via backend (Nodemailer ou autre)
    console.log('Contact :', data);
    alert('Message envoyé ! Nous vous répondrons rapidement.');
    reset();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-header">
        Envoyer un message
        <button className="close-btn" onClick={onClose}>×</button>
      </div>

      <div className="modal-body">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label>Nom complet *</label>
            <input {...register('name')} placeholder="Votre nom" />
            {errors.name && <p className="error">{errors.name.message}</p>}
          </div>

          <div>
            <label>Téléphone</label>
            <input {...register('phone')} placeholder="Votre téléphone" />
          </div>

          <div>
            <label>Email *</label>
            <input type="email" {...register('email')} placeholder="Votre email" />
            {errors.email && <p className="error">{errors.email.message}</p>}
          </div>

          <div>
            <label>Message *</label>
            <textarea {...register('message')} placeholder="Votre message" rows={5} />
            {errors.message && <p className="error">{errors.message.message}</p>}
          </div>

          <div className="button-group">
            <button type="button" className="btn btn-cancel" onClick={onClose}>
              Fermer
            </button>
            <button type="submit" className="btn btn-primary">
              Envoyer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactModal;
