import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';

export function useAdminAuth() {
  const [, setLocation] = useLocation();
  const { data: user, isLoading } = trpc.auth.me.useQuery();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'admin')) {
      setLocation('/admin/login');
    }
  }, [user, isLoading, setLocation]);

  return { user, isLoading, isAdmin: user?.role === 'admin' };
}
