'use client';

import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserIcon, MailIcon, GalleryVerticalEndIcon } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { signupSchema, type SignupData } from '@/shared/lib/auth-schemas';
import { Button } from '@/shared/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/shared/ui/input-group';
import { InputPassword } from '@/shared/ui/input-password';
import { Spinner } from './spinner';

interface SignupFormProps extends Omit<React.ComponentProps<'div'>, 'onSubmit'> {
  onSubmit: (data: SignupData) => Promise<void>;
  error?: string | null;
}

export function SignupForm({ onSubmit, error, className, ...props }: SignupFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupData>({
    resolver: zodResolver(signupSchema),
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
            <h1 className="text-xl font-bold">Crear una cuenta</h1>
            <FieldDescription>
              ¿Ya tienes cuenta? <a href="/">Inicia sesión</a>
            </FieldDescription>
          </div>
          <Field>
            <FieldLabel htmlFor="name">Nombre</FieldLabel>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <UserIcon className="size-4" />
              </InputGroupAddon>
              <InputGroupInput
                id="name"
                type="text"
                placeholder="Juan Pérez"
                {...register('name')}
              />
            </InputGroup>
            {errors.name && <FieldError>{errors.name.message}</FieldError>}
          </Field>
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
          <Field>
            <FieldLabel htmlFor="confirmPassword">Confirmar contraseña</FieldLabel>
            <InputPassword
              id="confirmPassword"
              placeholder="••••••••"
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && <FieldError>{errors.confirmPassword.message}</FieldError>}
          </Field>
          {error && <p className="text-center text-sm text-destructive">{error}</p>}
          <Field>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner />
                  Creando
                </>
              ) : (
                'Crear cuenta'
              )}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </div>
  );
}
