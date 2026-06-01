'use client';

import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MailIcon, GalleryVerticalEndIcon } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { loginSchema, type LoginData } from '@/shared/lib/auth-schemas';
import { Button } from '@/shared/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/shared/ui/input-group';
import { InputPassword } from '@/shared/ui/input-password';
import { Spinner } from './spinner';

interface LoginFormProps extends Omit<React.ComponentProps<'div'>, 'onSubmit'> {
  onSubmit: (data: LoginData) => Promise<void>;
  error?: string | null;
}

export function LoginForm({ onSubmit, error, className, ...props }: LoginFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
  });

  const watchPassword = useWatch({ control, name: 'password' });

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <div className="flex flex-col items-center gap-2 text-center">
            <a href="/" className="flex flex-col items-center gap-2 font-medium">
              <div className="flex size-8 items-center justify-center rounded-md">
                <GalleryVerticalEndIcon className="size-6" />
              </div>
              <span className="sr-only">Acme Inc.</span>
            </a>
            <h1 className="text-xl font-bold">Bienvenido de nuevo</h1>
            <FieldDescription>
              ¿No tienes cuenta? <a href="/signup">Regístrate</a>
            </FieldDescription>
          </div>
          <Field>
            <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <MailIcon className="size-4" />
              </InputGroupAddon>
              <InputGroupInput
                id="email"
                type="email"
                placeholder="correo@ejemplo.com"
                {...register('email')}
              />
            </InputGroup>
            {errors.email && <FieldError>{errors.email.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Contraseña</FieldLabel>
            <InputPassword
              id="password"
              placeholder="••••••••"
              showStrength
              value={watchPassword || ''}
              {...register('password')}
            />
            {errors.password && <FieldError>{errors.password.message}</FieldError>}
          </Field>
          {error && <p className="text-center text-sm text-destructive">{error}</p>}
          <Field>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner />
                  Ingresando
                </>
              ) : (
                'Iniciar sesión'
              )}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </div>
  );
}
