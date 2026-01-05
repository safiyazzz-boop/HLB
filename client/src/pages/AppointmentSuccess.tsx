import { useEffect, useState } from 'react';
import { useSearchParams } from 'wouter';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';

export function AppointmentSuccess() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  const sessionId = searchParams.get('session_id');
  const confirmMutation = trpc.appointment.confirmPayment.useMutation();

  useEffect(() => {
    if (!sessionId) {
      setStatus('error');
      setMessage('Session ID manquant');
      return;
    }

    // Confirmer le paiement et envoyer l'email
    confirmMutation.mutate(
      { sessionId },
      {
        onSuccess: () => {
          setStatus('success');
          setMessage('Votre réservation de rendez-vous est confirmée !');
        },
        onError: (error) => {
          setStatus('error');
          setMessage(error.message || 'Erreur lors de la confirmation du paiement');
        },
      }
    );
  }, [sessionId]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {status === 'loading' && (
          <div className="animate-spin">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto" />
          </div>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Succès !</h1>
            <p className="text-gray-600 mb-4">{message}</p>
            <p className="text-sm text-gray-500 mb-2">
              Un email de confirmation a été envoyé à votre adresse email.
            </p>
            <p className="text-sm text-gray-500 mb-8">
              Vous recevrez aussi un rappel 24h avant le rendez-vous.
            </p>
            <Button
              onClick={() => (window.location.href = '/')}
              className="w-full"
            >
              Retour à l'accueil
            </Button>
          </>
        )}

        {status === 'error' && (
          <>
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Erreur</h1>
            <p className="text-gray-600 mb-8">{message}</p>
            <Button
              onClick={() => (window.location.href = '/')}
              className="w-full"
            >
              Retour à l'accueil
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
