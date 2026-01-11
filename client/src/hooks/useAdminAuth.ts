import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';

export function useAdminAuth() {
  const [, setLocation] = useLocation();
  const { data: adminStatus, isLoading } = trpc.admin.checkAdminStatus.useQuery();

  useEffect(() => {
    if (!isLoading) {
      if (!adminStatus?.isAuthenticated) {
        // Rediriger vers la page de login si non authentifié
        setLocation('/admin/login');
      } else if (!adminStatus?.isAdmin) {
        // Rediriger vers l'accueil si authentifié mais pas admin
        setLocation('/');
      }
    }
  }, [adminStatus, isLoading, setLocation]);

  return {
    user: adminStatus ? { email: adminStatus.email, name: adminStatus.name } : null,
    isLoading,
    isAdmin: adminStatus?.isAdmin || false,
    isAuthenticated: adminStatus?.isAuthenticated || false,
  };
}
