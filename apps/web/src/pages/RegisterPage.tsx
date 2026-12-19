import { Link, useSearchParams } from 'react-router';
import { RegisterForm, withNext } from '../features/auth';
import { AuthCard } from './AuthCard';

export default function RegisterPage() {
  const [params] = useSearchParams();

  return (
    <AuthCard
      title="Crear cuenta"
      footer={
        <>
          ¿Ya tienes cuenta?{' '}
          <Link
            to={withNext('/login', params.get('next'))}
            className="text-o-accent hover:text-o-accent-strong font-semibold underline underline-offset-4"
          >
            Inicia sesión
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}
