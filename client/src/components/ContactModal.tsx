import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import './Modal.css';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const sendMessageMutation = trpc.contact.sendMessage.useMutation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      await sendMessageMutation.mutateAsync({
        name: formData.name,
        email: formData.email,
        phone: formData.phone || undefined,
        subject: formData.subject,
        message: formData.message,
      });

      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      });

      setTimeout(() => {
        onClose();
        setSubmitStatus('idle');
      }, 2000);
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
      setSubmitStatus('error');
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-content-compact" style={{ maxWidth: '480px', width: '100%' }}>
        <div className="modal-header">
          <h2>Nous contacter</h2>
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              right: '20px',
              top: '20px',
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: 'white',
            }}
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          {submitStatus === 'success' && (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
            }}>
              <div style={{
                fontSize: '48px',
                marginBottom: '20px',
              }}>✓</div>
              <h3 style={{ color: '#0055A5', marginBottom: '16px' }}>Message envoyé !</h3>
              <p style={{ color: '#666', fontSize: '16px' }}>
                Merci de nous avoir contactés. Nous vous répondrons dans les plus brefs délais.
              </p>
            </div>
          )}

          {submitStatus !== 'success' && (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              <label>Nom *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Votre nom"
              />

              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="votre.email@example.com"
              />

              <label>Téléphone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+33 7 XX XX XX XX"
              />

              <label>Sujet *</label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                placeholder="Sujet de votre message"
              />

              <label>Message *</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                placeholder="Votre message..."
                style={{ marginBottom: '32px' }}
              />

              {submitStatus === 'error' && (
                <div style={{
                  background: '#fee',
                  border: '2px solid #fcc',
                  borderRadius: '16px',
                  padding: '20px',
                  marginBottom: '32px',
                  color: '#c33',
                  fontSize: '16px',
                  textAlign: 'center',
                }}>
                  ✗ Erreur lors de l'envoi. Veuillez réessayer.
                </div>
              )}

              <div className="modal-footer" style={{ marginTop: '0' }}>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary"
                  style={{
                    flex: 1,
                    opacity: isSubmitting ? 0.7 : 1,
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isSubmitting ? 'Envoi...' : 'Envoyer'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary"
                  style={{ flex: 1 }}
                >
                  Annuler
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
