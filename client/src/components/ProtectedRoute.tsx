import { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: 'admin' | 'user';
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  // Protection is handled server-side via adminProcedure
  // Just render children
  return <>{children}</>;
}
