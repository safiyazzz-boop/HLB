import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { CheckCircle, Calendar, Clock, Mail, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentSuccess() {
  const [, setLocation] = useLocation();
  const [appointmentData, setAppointmentData] = useState<any>(null);

  useEffect(() => {
    // Get appointment data from sessionStorage or URL params
    const stored = sessionStorage.getItem('appointmentData');
    if (stored) {
      setAppointmentData(JSON.parse(stored));
      sessionStorage.removeItem('appointmentData');
    }
  }, []);

  const handleReturnHome = () => {
    setLocation('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#004c85] to-[#0087b2] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-8 text-center">
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <CheckCircle className="w-16 h-16 text-[#379a00]" />
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Paiement confirmé !
        </h1>
        <p className="text-gray-600 mb-8">
          Votre rendez-vous a été réservé avec succès.
        </p>

        {/* Appointment Details */}
        <div className="bg-blue-50 rounded-lg p-6 mb-8 text-left space-y-4">
          {appointmentData?.firstName && (
            <div>
              <p className="text-sm text-gray-600">Nom</p>
              <p className="font-semibold text-gray-800">
                {appointmentData.firstName} {appointmentData.lastName}
              </p>
            </div>
          )}

          {appointmentData?.email && (
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#0087b2] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-semibold text-gray-800">{appointmentData.email}</p>
              </div>
            </div>
          )}

          {appointmentData?.appointmentDate && (
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-[#0087b2] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-gray-600">Date</p>
                <p className="font-semibold text-gray-800">
                  {new Date(appointmentData.appointmentDate).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          )}

          {appointmentData?.appointmentTime && (
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#0087b2] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-gray-600">Heure</p>
                <p className="font-semibold text-gray-800">{appointmentData.appointmentTime}</p>
              </div>
            </div>
          )}
        </div>

        {/* Confirmation Message */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
          <p className="text-sm text-green-800">
            ✓ Un email de confirmation avec tous les détails a été envoyé à <strong>{appointmentData?.email}</strong>
          </p>
        </div>

        {/* CTA Button */}
        <Button
          onClick={handleReturnHome}
          className="w-full bg-[#0087b2] hover:bg-[#006a8a] text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
        >
          Retour à l'accueil
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
