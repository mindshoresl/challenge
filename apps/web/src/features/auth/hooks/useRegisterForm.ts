import { registerRequestSchema } from '@orbita/contracts';
import { useRegisterMutation } from '../api';
import { useAccountForm } from './useAccountForm';

export function useRegisterForm() {
  const [register, { isLoading }] = useRegisterMutation();
  const form = useAccountForm(
    registerRequestSchema,
    { displayName: '', email: '', password: '' },
    (values) => register(values).unwrap(),
  );

  return { ...form, isLoading };
}
