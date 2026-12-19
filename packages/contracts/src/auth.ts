import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 10;
const PASSWORD_MAX_LENGTH = 128;

/** Emails are compared in lowercase, so "Ana@x.com" and "ana@x.com" are the same account. */
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Escribe un correo electrónico válido'));

export const registerRequestSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`)
    .max(PASSWORD_MAX_LENGTH, `La contraseña admite hasta ${PASSWORD_MAX_LENGTH} caracteres`),
  displayName: z
    .string()
    .trim()
    .min(1, 'Escribe tu nombre')
    .max(50, 'El nombre admite hasta 50 caracteres'),
});

/** Login does not enforce the registration rules: an old account must still be able to enter. */
export const loginRequestSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Escribe tu contraseña').max(PASSWORD_MAX_LENGTH),
});

export const publicUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  displayName: z.string(),
});

export const sessionResponseSchema = z.object({
  accessToken: z.string(),
  user: publicUserSchema,
});

export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type PublicUser = z.infer<typeof publicUserSchema>;
export type SessionResponse = z.infer<typeof sessionResponseSchema>;
