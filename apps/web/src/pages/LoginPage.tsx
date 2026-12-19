import { Link, useSearchParams } from 'react-router';
import { LoginForm, withNext } from '../features/auth';
import { AuthCard } from './AuthCard';

export default function LoginPage() {
  const [params] = useSearchParams();

  return (
    <AuthCard
      title="Iniciar sesión"
      footer={
        <>
          ¿No tienes cuenta?{' '}
          <Link
            to={withNext('/registro', params.get('next'))}
            className="text-o-accent hover:text-o-accent-strong font-semibold underline underline-offset-4"
          >
            Crea una
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
