import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/entities/session/lib/auth-store';

export function PublicRoute({ children }: { children: React.ReactNode }) {
  const status = useAuthStore((store) => store.status);
  if (status === 'loading') return null;
  if (status === 'authenticated') return <Navigate to="/search" replace />;
  return children;
}
