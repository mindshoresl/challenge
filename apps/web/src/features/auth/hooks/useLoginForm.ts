import { loginRequestSchema } from '@orbita/contracts';
import { useLoginMutation } from '../api';
import { useAccountForm } from './useAccountForm';

export function useLoginForm() {
  const [login, { isLoading }] = useLoginMutation();
  const form = useAccountForm(loginRequestSchema, { email: '', password: '' }, (values) =>
    login(values).unwrap(),
  );

  return { ...form, isLoading };
}
