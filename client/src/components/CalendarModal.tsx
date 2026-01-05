import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import './Modal.css';

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CalendarModal({ isOpen, onClose }: CalendarModalProps) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');

  // Mutation pour créer la session Stripe
  const createCheckoutMutation = trpc.appointment.createCheckoutSession.useMutation();

  const handlePayment = async (): Promise<void> => {
    if (!userEmail) {
      alert('Veuillez entrer votre email');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await createCheckoutMutation.mutateAsync({
        appointmentId: 0,
        email: userEmail,
        name: userName || 'Client',
        priceHt: 99,
      });

      if (result.url) {
        window.location.href = result.url;
      }
    } catch (error) {
      console.error('Erreur lors de la création de la session Stripe:', error);
      alert('Erreur lors du paiement. Veuillez réessayer.');
      setIsProcessing(false);
    }
  };

  const handleCloseAll = (): void => {
    setShowPaymentModal(false);
    setUserEmail('');
    setUserName('');
    setIsProcessing(false);
    onClose();
  };

  const handleContinuePayment = (): void => {
    setShowPaymentModal(true);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Modal Calendly */}
      {!showPaymentModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-content-compact" style={{ maxWidth: '480px', maxHeight: '900px', width: '100%' }}>
            <div className="modal-header">
              <h2 style={{ fontSize: '24px', margin: '0' }}>Prendre un rendez-vous</h2>
              <button
                onClick={handleCloseAll}
                style={{
                  position: 'absolute',
                  right: '20px',
                  top: '20px',
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#666',
                }}
              >
                ✕
              </button>
            </div>

            <div className="modal-body" style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Infos tarif et durée */}
              <div style={{
                display: 'flex',
                gap: '20px',
                justifyContent: 'center',
                padding: '12px',
                background: '#f5f5f5',
                borderRadius: '8px',
                fontSize: '13px',
              }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#666' }}>Tarif</p>
                  <p style={{ margin: '0', fontSize: '16px', fontWeight: 'bold', color: '#0055A5' }}>99€ HT</p>
                </div>
                <div style={{ width: '1px', background: '#ddd' }} />
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#666' }}>Durée</p>
                  <p style={{ margin: '0', fontSize: '16px', fontWeight: 'bold', color: '#0055A5' }}>45 min</p>
                </div>
              </div>

              {/* Calendly iframe */}
              <iframe
                src="https://calendly.com/samanthapl/rdv-exploratoire-high-level-business"
                width="100%"
                height="600"
                frameBorder="0"
                style={{ borderRadius: '8px', flex: 1, minHeight: '600px' }}
              />

              {/* Bouton pour continuer vers le paiement */}
              <button
                onClick={handleContinuePayment}
                style={{
                  background: '#8DC63F',
                  color: 'white',
                  padding: '12px 24px',
                  fontSize: '14px',
                  fontWeight: '600',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                Continuer vers le paiement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Paiement */}
      {showPaymentModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-content-compact" style={{ maxWidth: '480px', maxHeight: '900px', width: '100%' }}>
            <div className="modal-header">
              <h2 style={{ fontSize: '24px', margin: '0' }}>Confirmer votre réservation</h2>
              <button
                onClick={handleCloseAll}
                disabled={isProcessing}
                style={{
                  position: 'absolute',
                  right: '20px',
                  top: '20px',
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                  color: '#666',
                  opacity: isProcessing ? 0.5 : 1,
                }}
              >
                ✕
              </button>
            </div>

            <div className="modal-body" style={{ padding: '30px 20px', textAlign: 'center' }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: '#4CAF50',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                fontSize: '32px',
                color: 'white',
              }}>
                ✓
              </div>

              <h3 style={{
                fontSize: '20px',
                fontWeight: 'bold',
                color: '#1a1a1a',
                margin: '0 0 16px 0',
              }}>
                Pré-réservation confirmée
              </h3>

              <div style={{
                background: '#f0f9ff',
                border: '1px solid #00D4B5',
                borderRadius: '8px',
                padding: '16px',
                marginBottom: '24px',
                textAlign: 'left',
              }}>
                <p style={{
                  fontSize: '13px',
                  color: '#666',
                  lineHeight: '1.5',
                  margin: '0',
                }}>
                  Votre rendez-vous est pré-réservé. Procédez au paiement pour confirmer définitivement votre rendez-vous.
                </p>
              </div>

              {/* Champs email et nom */}
              <div style={{ marginBottom: '20px', textAlign: 'left' }}>
                <label style={{ fontSize: '13px', color: '#666', fontWeight: '600', display: 'block', marginBottom: '6px' }}>
                  Email *
                </label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="votre@email.com"
                  disabled={isProcessing}
                  style={{
                    width: '100%',
                    padding: '10px',
                    fontSize: '14px',
                    border: '1px solid #e0e0e0',
                    borderRadius: '6px',
                    boxSizing: 'border-box',
                    opacity: isProcessing ? 0.5 : 1,
                  }}
                />
              </div>

              <div style={{ marginBottom: '24px', textAlign: 'left' }}>
                <label style={{ fontSize: '13px', color: '#666', fontWeight: '600', display: 'block', marginBottom: '6px' }}>
                  Nom (optionnel)
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Votre nom"
                  disabled={isProcessing}
                  style={{
                    width: '100%',
                    padding: '10px',
                    fontSize: '14px',
                    border: '1px solid #e0e0e0',
                    borderRadius: '6px',
                    boxSizing: 'border-box',
                    opacity: isProcessing ? 0.5 : 1,
                  }}
                />
              </div>

              <div style={{
                background: '#f5f5f5',
                borderRadius: '8px',
                padding: '16px',
                marginBottom: '24px',
              }}>
                <p style={{ fontSize: '13px', color: '#666', margin: '0 0 8px 0' }}>Montant à payer :</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#0055A5', margin: '0' }}>
                  107,42€ TTC
                </p>
                <p style={{ fontSize: '12px', color: '#999', margin: '4px 0 0 0' }}>
                  (99€ HT + 8,5% TVA)
                </p>
              </div>

              <button
                onClick={handlePayment}
                disabled={isProcessing || !userEmail}
                style={{
                  background: isProcessing || !userEmail ? '#ccc' : '#8DC63F',
                  color: 'white',
                  padding: '14px 32px',
                  fontSize: '16px',
                  fontWeight: '600',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: isProcessing || !userEmail ? 'not-allowed' : 'pointer',
                  width: '100%',
                  marginBottom: '10px',
                }}
              >
                {isProcessing ? 'Redirection vers Stripe...' : 'Payer maintenant'}
              </button>

              <button
                onClick={() => setShowPaymentModal(false)}
                disabled={isProcessing}
                style={{
                  background: 'transparent',
                  color: '#666',
                  padding: '14px 32px',
                  fontSize: '16px',
                  fontWeight: '600',
                  border: '1px solid #e0e0e0',
                  borderRadius: '6px',
                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                  width: '100%',
                  opacity: isProcessing ? 0.5 : 1,
                }}
              >
                Retour
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
