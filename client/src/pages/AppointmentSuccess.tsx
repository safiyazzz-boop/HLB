import { useEffect, useState } from 'react';
import { useSearchParams } from 'wouter';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AppointmentSuccess() {
  const [searchParams] = useSearchParams();

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Succès</h1>
        <p className="text-gray-600 mb-6">
          Votre rendez-vous est maintenant confirmé.
        </p>
        <p className="text-sm text-gray-600 mb-2">
          Vous recevrez un mail de rappel 24h avant.
        </p>
        <p className="text-sm text-gray-600 mb-2">
          Toute réservation est ferme, définitive et non remboursable.
        </p>
        <p className="text-sm text-gray-600 mb-8">
          Aucune annulation ne sera possible, y compris en cas de force majeure.
        </p>
        <Button
          onClick={() => (window.location.href = '/')}
          className="w-full"
        >
          Retour à l'accueil
        </Button>
      </div>
    </div>
  );
}
