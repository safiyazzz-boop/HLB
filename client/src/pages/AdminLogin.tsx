import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, ArrowLeft, Mail, Lock, Loader2, AlertCircle, UserPlus } from 'lucide-react';

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  
  const utils = trpc.useUtils();

  // Check if already logged in - only run once on mount
  const { data: currentAdmin, isLoading: checkingAuth } = trpc.adminAuth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (currentAdmin) {
      setLocation('/admin');
    }
  }, [currentAdmin, setLocation]);

  const loginMutation = trpc.adminAuth.login.useMutation({
    onSuccess: async () => {
      // Invalidate the me query to refresh auth state
      await utils.adminAuth.me.invalidate();
      setLocation('/admin');
    },
    onError: (err) => {
      setError(err.message);
      setIsSubmitting(false);
    },
    onSettled: () => {
      setIsSubmitting(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isSubmitting) return;
    
    setError('');
    setIsSubmitting(true);
    
    // Use the current values directly
    const emailValue = email.trim();
    const passwordValue = password;
    
    if (!emailValue || !passwordValue) {
      setError('Veuillez remplir tous les champs');
      setIsSubmitting(false);
      return;
    }
    
    loginMutation.mutate({ email: emailValue, password: passwordValue });
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#0a1628] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-300">Vérification...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a1628] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-[#0055A5]/10 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-[#0055A5]" />
          </div>
          <CardTitle className="text-2xl text-gray-900">Admin Dashboard</CardTitle>
          <CardDescription className="text-gray-600">
            Connectez-vous pour accéder au tableau de bord administrateur
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-700">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700">Mot de passe</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  autoComplete="current-password"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-[#0055A5] hover:bg-[#004488] text-white"
              disabled={isSubmitting || loginMutation.isPending}
            >
              {(isSubmitting || loginMutation.isPending) ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Connexion...
                </>
              ) : (
                "Se connecter"
              )}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setLocation('/admin/forgot-password')}
                className="text-sm text-[#0055A5] hover:underline"
              >
                Mot de passe oublié ?
              </button>
            </div>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">OU</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setLocation('/admin/register')}
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Créer un compte
            </Button>

            <Button
              type="button"
              variant="ghost"
              className="w-full text-gray-500"
              onClick={() => setLocation('/')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour au site
            </Button>
          </form>

          <p className="text-center text-xs text-gray-500 mt-6">
            Accès réservé aux administrateurs autorisés
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
