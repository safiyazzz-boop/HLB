import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Shield, LogIn, ArrowLeft } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { getLoginUrl } from '@/const';

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { data: adminStatus, isLoading } = trpc.admin.checkAdminStatus.useQuery();

  // Si déjà connecté et admin, rediriger vers le dashboard
  useEffect(() => {
    if (!isLoading && adminStatus?.isAdmin) {
      setLocation('/admin');
    }
  }, [adminStatus, isLoading, setLocation]);

  const handleLogin = () => {
    window.location.href = getLoginUrl();
  };

  const handleBackToSite = () => {
    setLocation('/');
  };

  // Afficher un écran de chargement pendant la vérification
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-300">Vérification...</p>
        </div>
      </div>
    );
  }

  // Si connecté mais pas admin
  if (adminStatus?.isAuthenticated && !adminStatus?.isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle size={32} className="text-red-600" />
              </div>
            </div>
            <CardTitle className="text-center text-red-600">Accès Refusé</CardTitle>
            <CardDescription className="text-center">
              Vous êtes connecté en tant que <strong>{adminStatus.email}</strong>, mais vous n'avez pas les droits administrateur.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-800">
                Si vous pensez que c'est une erreur, contactez un administrateur pour qu'il vous accorde les droits nécessaires.
              </p>
            </div>
            <Button
              onClick={handleBackToSite}
              variant="outline"
              className="w-full"
            >
              <ArrowLeft size={18} className="mr-2" />
              Retour au site
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Page de connexion standard
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white">
              <Shield size={32} />
            </div>
          </div>
          <CardTitle className="text-center text-2xl">Admin Dashboard</CardTitle>
          <CardDescription className="text-center">
            Connectez-vous pour accéder au tableau de bord administrateur
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <Button
            onClick={handleLogin}
            className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-base"
          >
            <LogIn size={20} className="mr-2" />
            Se connecter avec Manus
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-slate-500">ou</span>
            </div>
          </div>

          <Button
            onClick={handleBackToSite}
            variant="outline"
            className="w-full"
          >
            <ArrowLeft size={18} className="mr-2" />
            Retour au site
          </Button>

          <div className="text-center text-sm text-slate-500">
            <p>Accès réservé aux administrateurs autorisés</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
