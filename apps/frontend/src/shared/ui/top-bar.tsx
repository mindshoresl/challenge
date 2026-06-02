import { useAuthStore } from '@/entities/session/lib/auth-store';
import { Button } from './button';
import { ThemeToggle } from './theme-toggle';

export function TopBar() {
  const user = useAuthStore((store) => store.user);
  const isAuthenticated = useAuthStore((store) => store.status === 'authenticated');
  const logout = useAuthStore((store) => store.logout);

  return (
    <header className="flex h-14 items-center justify-between border-b px-4">
      <div className="flex items-center gap-3"></div>
      <div className="flex items-center gap-2">
        {isAuthenticated && (
          <>
            <span className="text-sm text-muted-foreground">{user?.name}</span>
            <Button variant="ghost" size="xs" onClick={logout}>
              Cerrar sesión
            </Button>
          </>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
