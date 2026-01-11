import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';

export function useAdminAuth() {
  const [, setLocation] = useLocation();
  const { data: currentAdmin, isLoading } = trpc.adminAuth.me.useQuery();

  useEffect(() => {
    if (!isLoading && !currentAdmin) {
      // Rediriger vers la page de login si non authentifié
      setLocation('/admin/login');
    }
  }, [currentAdmin, isLoading, setLocation]);

  return {
    user: currentAdmin ? { 
      id: currentAdmin.id,
      email: currentAdmin.email, 
      name: currentAdmin.name,
      lastLoginAt: currentAdmin.lastLoginAt,
      createdAt: currentAdmin.createdAt,
    } : null,
    isLoading,
    isAdmin: !!currentAdmin,
    isAuthenticated: !!currentAdmin,
  };
}
