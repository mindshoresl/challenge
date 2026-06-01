import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/entities/session/lib/auth-store';
import { AuthLayout } from '@/shared/ui/auth-layout';
import { LoginForm } from '@/shared/ui/login-form';
import type { LoginData } from '@/shared/lib/auth-schemas';

export function LoginPage() {
  const login = useAuthStore((store) => store.login);
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: LoginData) => {
    setError(null);
    try {
      await login(data);
      navigate('/search');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Credenciales inválidas');
    }
  };

  return (
    <AuthLayout>
      <LoginForm onSubmit={handleSubmit} error={error} />
    </AuthLayout>
  );
}
