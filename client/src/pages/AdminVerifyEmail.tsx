import { useEffect, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, XCircle, Loader2, ArrowRight, Mail } from 'lucide-react';

export default function AdminVerifyEmail() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const token = new URLSearchParams(search).get('token');
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const verifyMutation = trpc.adminAuth.verifyEmail.useMutation({
    onSuccess: () => {
      setStatus('success');
    },
    onError: (err) => {
      setStatus('error');
      setErrorMessage(err.message);
    },
  });

  useEffect(() => {
    if (token) {
      verifyMutation.mutate({ token });
    } else {
      setStatus('error');
      setErrorMessage('Token de vérification manquant');
    }
  }, [token]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#0a1628] flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
            <CardTitle className="text-2xl text-gray-900">Vérification en cours...</CardTitle>
            <CardDescription className="text-gray-600">
              Veuillez patienter pendant que nous vérifions votre email
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-[#0a1628] flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-gray-900">Email vérifié !</CardTitle>
            <CardDescription className="text-gray-600">
              Votre compte administrateur est maintenant actif
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800">
                Vous pouvez maintenant vous connecter avec votre email et mot de passe pour accéder au tableau de bord administrateur.
              </p>
            </div>
            
            <Button
              className="w-full bg-[#0055A5] hover:bg-[#004488] text-white"
              onClick={() => setLocation('/admin/login')}
            >
              Se connecter
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a1628] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl text-gray-900">Échec de la vérification</CardTitle>
          <CardDescription className="text-gray-600">
            {errorMessage || 'Une erreur est survenue lors de la vérification'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-amber-600 mt-0.5" />
              <div className="text-sm text-amber-800">
                <p className="font-medium mb-1">Que faire ?</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Vérifiez que vous avez cliqué sur le bon lien</li>
                  <li>Le lien peut avoir expiré (24h)</li>
                  <li>Vous pouvez demander un nouveau lien de vérification</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <Button
              className="w-full bg-[#0055A5] hover:bg-[#004488] text-white"
              onClick={() => setLocation('/admin/register')}
            >
              S'inscrire à nouveau
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setLocation('/admin/login')}
            >
              Retour à la connexion
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
