import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { getLoginUrl } from '@/const';
import { AlertCircle, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// Separate component to handle logout mutation
function LogoutButton() {
  const [, setLocation] = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      setLocation('/');
    } catch (error) {
      console.error('Logout failed:', error);
      // Force redirect even if logout fails
      setLocation('/');
    }
  };

  return (
    <Button
      onClick={handleLogout}
      variant="outline"
      className="w-full"
      disabled={logoutMutation.isPending}
    >
      {logoutMutation.isPending ? 'Déconnexion...' : 'Se déconnecter'}
    </Button>
  );
}

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
}

export function ProtectedRoute({ children, requiredRole = 'admin' }: ProtectedRouteProps) {
  const [, setLocation] = useLocation();
  const { data: user, isLoading, error } = trpc.auth.meWithRole.useQuery();

  // Check if user is authenticated and has the required role
  const isAuthorized = user && (requiredRole === 'user' || user.role === requiredRole);

  // If loading, show a loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-slate-600">Vérification de l'authentification...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If not authorized, show error message with login CTA
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="text-red-600" size={24} />
              </div>
            </div>
            <CardTitle className="text-center">Accès Refusé</CardTitle>
            <CardDescription className="text-center">
              {!user
                ? 'Vous devez être connecté pour accéder à cette page'
                : 'Vous devez avoir le rôle administrateur pour accéder à cette page'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-800">
                {!user
                  ? 'Connectez-vous avec votre compte Manus pour continuer.'
                  : `Vous êtes connecté en tant que ${user.email}, mais vous n'avez pas les droits administrateur.`}
              </p>
            </div>

            <div className="space-y-2">
              {!user ? (
                <Button
                  onClick={() => (window.location.href = getLoginUrl())}
                  className="w-full"
                  size="lg"
                >
                  <LogIn className="mr-2" size={18} />
                  Se connecter
                </Button>
              ) : (
                <>
                  <LogoutButton />
                  <Button onClick={() => setLocation('/')} variant="secondary" className="w-full">
                    Retour à l'accueil
                  </Button>
                </>
              )}
            </div>

            <div className="pt-4 border-t text-center text-xs text-slate-600">
              <p>Si vous pensez que c'est une erreur, contactez l'administrateur.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If authorized, render the protected content
  return <>{children}</>;
}
