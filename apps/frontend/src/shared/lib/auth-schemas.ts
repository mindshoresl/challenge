import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Correo electrónico inválido'),
  password: z.string().trim().min(8, 'La contraseña debe tener al menos 8 caracteres'),
});

export const signupSchema = z
  .object({
    name: z.string().trim().min(1, 'El nombre es obligatorio').max(100),
    email: z.string().trim().email('Correo electrónico inválido'),
    password: z.string().trim().min(8, 'La contraseña debe tener al menos 8 caracteres'),
    confirmPassword: z.string().trim().min(1, 'Por favor confirma tu contraseña'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type LoginData = z.infer<typeof loginSchema>;
export type SignupData = z.infer<typeof signupSchema>;
