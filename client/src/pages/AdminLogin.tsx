import { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Mail, Lock, Loader2, AlertCircle, Eye, EyeOff, ArrowLeft } from 'lucide-react';

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Utilisation de publicProcedure.me avec gestion d'erreur silencieuse
  // On desactive les retries et on ignore les erreurs pour eviter le message 10002
  const { data: currentAdmin, isLoading: checkingAuth } = trpc.adminAuth.me.useQuery(undefined, {
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
    throwOnError: false,
  });

  // Redirection si deja connecte
  useEffect(() => {
    if (currentAdmin) {
      setLocation('/admin');
    }
  }, [currentAdmin, setLocation]);

  const loginMutation = trpc.adminAuth.login.useMutation({
    onSuccess: () => {
      // Forcer un rechargement complet pour s'assurer que les cookies sont pris en compte
      window.location.href = '/admin';
    },
    onError: (err) => {
      setError(err.message || 'Erreur de connexion. Veuillez verifier vos identifiants.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    loginMutation.mutate({
      email: formData.email,
      password: formData.password,
    });
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#0a1628] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-300">Verification...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a1628] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white border-none shadow-2xl">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-16 h-16 bg-[#0055A5]/10 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-[#0055A5]" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">Admin Dashboard</CardTitle>
          <CardDescription className="text-gray-600">
            Connectez-vous pour acceder a la gestion
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2 animate-in fade-in duration-300">
                <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="pl-10 bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-gray-700 font-medium">Mot de passe</Label>
                <Link href="/admin/forgot-password" title="Mot de passe oublie ?" className="text-xs text-[#0055A5] hover:underline">
                  Oublie ?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="pl-10 pr-10 bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-[#0055A5] hover:bg-[#004488] text-white font-bold py-6 shadow-lg shadow-blue-900/20 transition-all active:scale-[0.98]"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                "Se connecter"
              )}
            </Button>

            <div className="pt-2">
              <Button
                type="button"
                variant="ghost"
                className="w-full text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                onClick={() => setLocation('/')}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour au site
              </Button>
            </div>
          </form>
          
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold">
              Acces Securise HLB
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
