import { useAuthStore } from '@/entities/session/lib/auth-store';
import { Button } from '@/shared/ui/button';

export function SearchPage() {
  const user = useAuthStore((store) => store.user);
  const logout = useAuthStore((store) => store.logout);

  return (
    <div className="flex flex-col min-h-svh items-center justify-center">
      <p className="text-lg mb-2">Bienvenido, {user?.name}</p>
      <Button onClick={() => logout()}>Cerrar sesion</Button>
    </div>
  );
}
