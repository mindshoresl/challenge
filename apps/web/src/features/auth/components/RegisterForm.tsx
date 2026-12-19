import { PASSWORD_MIN_LENGTH } from '@orbita/contracts';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { PasswordInput } from '../../../shared/ui/PasswordInput';
import { useRegisterForm } from '../hooks/useRegisterForm';

export function RegisterForm() {
  const { formError, submit, isLoading, ...form } = useRegisterForm();

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Input
        label="Nombre visible"
        autoFocus
        autoComplete="nickname"
        value={form.values.displayName}
        error={form.errors.displayName}
        onChange={(event) => form.setField('displayName', event.target.value)}
        onBlur={() => form.validateField('displayName')}
      />
      <Input
        label="Correo electrónico"
        type="email"
        autoComplete="email"
        value={form.values.email}
        error={form.errors.email}
        onChange={(event) => form.setField('email', event.target.value)}
        onBlur={() => form.validateField('email')}
      />
      <PasswordInput
        label={`Contraseña (mínimo ${PASSWORD_MIN_LENGTH} caracteres)`}
        autoComplete="new-password"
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
        {isLoading ? 'Creando cuenta…' : 'Crear cuenta'}
      </Button>
    </form>
  );
}
