import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { PasswordInput } from '../../../shared/ui/PasswordInput';
import { useLoginForm } from '../hooks/useLoginForm';

export function LoginForm() {
  const { formError, submit, isLoading, ...form } = useLoginForm();

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Input
        label="Correo electrónico"
        autoFocus
        type="email"
        autoComplete="email"
        value={form.values.email}
        error={form.errors.email}
        onChange={(event) => form.setField('email', event.target.value)}
        onBlur={() => form.validateField('email')}
      />
      <PasswordInput
        label="Contraseña"
        autoComplete="current-password"
        value={form.values.password}
        error={form.errors.password}
        onChange={(event) => form.setField('password', event.target.value)}
        onBlur={() => form.validateField('password')}
      />
      {formError && (
        <p role="alert" className="text-o-danger text-sm">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" busy={isLoading}>
        {isLoading ? 'Iniciando sesión…' : 'Iniciar sesión'}
      </Button>
    </form>
  );
}
