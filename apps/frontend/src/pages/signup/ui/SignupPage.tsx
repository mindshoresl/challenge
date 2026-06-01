import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/entities/session/lib/auth-store';
import { AuthLayout } from '@/shared/ui/auth-layout';
import { SignupForm } from '@/shared/ui/signup-form';
import type { SignupData } from '@/shared/lib/auth-schemas';

export function SignupPage() {
  const register = useAuthStore((store) => store.register);
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: SignupData) => {
    setError(null);
    try {
      await register(data);
      navigate('/search');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear la cuenta');
    }
  };

  return (
    <AuthLayout>
      <SignupForm onSubmit={handleSubmit} error={error} />
    </AuthLayout>
  );
}
