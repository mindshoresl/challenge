import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/entities/session/lib/auth-store';
import { Spinner } from './spinner';

export function PublicRoute({ children }: { children: React.ReactNode }) {
  const status = useAuthStore((store) => store.status);
  if (status === 'loading')
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  if (status === 'authenticated') return <Navigate to="/search" replace />;
  return children;
}
