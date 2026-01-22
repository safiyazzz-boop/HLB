import { useState, useEffect, useRef } from 'react';
import { trpc } from '@/lib/trpc';
import './Modal.css';

// Déclaration du type Calendly global
declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (options: {
        url: string;
        parentElement: HTMLElement | null;
        prefill?: Record<string, string>;
        utm?: Record<string, string>;
      }) => void;
    };
  }
}

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CalendarModal({ isOpen, onClose }: CalendarModalProps) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [isAppointmentBooked, setIsAppointmentBooked] = useState(false);
  const calendlyContainerRef = useRef<HTMLDivElement>(null);

  // Mutation pour créer la session Stripe
  const createCheckoutMutation = trpc.appointment.createCheckoutSession.useMutation();

  // Initialiser le widget Calendly quand le modal s'ouvre
  useEffect(() => {
    if (isOpen && !showPaymentModal && calendlyContainerRef.current && window.Calendly) {
      // Vider le conteneur avant de réinitialiser
      calendlyContainerRef.current.innerHTML = '';
      
      // Initialiser le widget Calendly
      window.Calendly.initInlineWidget({
        url: 'https://calendly.com/samanthapl/rdv-exploratoire-high-level-business?hide_event_type_details=1&hide_gdpr_banner=1',
        parentElement: calendlyContainerRef.current,
      });
    }
  }, [isOpen, showPaymentModal]);

  // Écouter les messages de Calendly pour détecter une réservation
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Vérifier que le message vient de Calendly
      if (event.origin !== 'https://calendly.com') return;

      console.log('Message reçu de Calendly:', event.data);

      // Calendly envoie un message avec type 'calendly.event_scheduled' quand un créneau est réservé
      if (
        event.data?.event === 'calendly.event_scheduled' ||
        event.data === 'calendly.event_scheduled' ||
        (typeof event.data === 'object' && event.data?.type === 'calendly.event_scheduled')
      ) {
        console.log('✓ Calendly event detected:', event.data);
        setIsAppointmentBooked(true);
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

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
    setIsAppointmentBooked(false);
    onClose();
  };

  const handleContinuePayment = (): void => {
    setShowPaymentModal(true);
  };

  const handleConfirmSelection = (): void => {
    setIsAppointmentBooked(true);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Modal Calendly */}
      {!showPaymentModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-content-compact" style={{ maxWidth: '480px', maxHeight: '98vh', width: '100%', display: 'flex', flexDirection: 'column' }}>
            <div className="modal-header" style={{ padding: '12px 20px' }}>
              <h2 style={{ fontSize: '18px', margin: '0' }}>Prendre un rendez-vous</h2>
              <button
                onClick={handleCloseAll}
                className="modal-close-btn"
              >
                ✕
              </button>
            </div>

            <div className="modal-body" style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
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

              {/* Conteneur Calendly Widget */}
              <div 
                ref={calendlyContainerRef}
                style={{ 
                  minWidth: '320px', 
                  height: '900px',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  flex: 1,
                }}
              />

              {/* Bouton pour continuer vers le paiement - masqué jusqu'à la réservation */}
              {isAppointmentBooked ? (
                <>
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
                      transition: 'all 0.3s ease',
                      marginBottom: '10px',
                    }}
                  >
                    Continuer vers le paiement
                  </button>
                  <button
                    onClick={handleCloseAll}
                    className="modal-cancel-btn"
                  >
                    Annuler
                  </button>
                </>
              ) : (
                <>
                  <div
                    style={{
                      padding: '12px 24px',
                      fontSize: '13px',
                      color: '#999',
                      textAlign: 'center',
                      fontStyle: 'italic',
                    }}
                  >
                    Sélectionnez un créneau pour continuer
                  </div>
                  <button
                    onClick={handleConfirmSelection}
                    disabled={true}
                    style={{
                      background: '#ccc',
                      color: '#999',
                      padding: '12px 24px',
                      fontSize: '14px',
                      fontWeight: '600',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'not-allowed',
                      width: '100%',
                      transition: 'all 0.3s ease',
                      marginBottom: '10px',
                    }}
                  >
                    ✓ J'ai sélectionné un créneau
                  </button>
                  <button
                    onClick={handleCloseAll}
                    className="modal-cancel-btn"
                  >
                    Annuler
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Paiement */}
      {showPaymentModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-content-compact" style={{ maxWidth: '480px', maxHeight: '700px', width: '100%' }}>
            <div className="modal-header">
              <h2 style={{ fontSize: '22px', margin: '0' }}>Confirmer votre réservation</h2>
              <button
                onClick={handleCloseAll}
                disabled={isProcessing}
                className="modal-close-btn"
                style={{
                  opacity: isProcessing ? 0.5 : 1,
                  pointerEvents: isProcessing ? 'none' : 'auto',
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
                onClick={handleCloseAll}
                disabled={isProcessing}
                className="modal-cancel-btn"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
