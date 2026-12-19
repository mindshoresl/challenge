import { type FormEvent, useState } from 'react';
import type { z } from 'zod';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { useSchemaForm } from '../../../shared/hooks/useSchemaForm';

/** What login and registration share: validate, send and show what the server rejects. */
export function useAccountForm<T extends Record<string, string>>(
  schema: z.ZodType<T, T>,
  initial: T,
  send: (values: T) => Promise<unknown>,
) {
  const form = useSchemaForm(schema, initial);
  const [formError, setFormError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    const values = form.validate();
    if (!values) return;

    try {
      await send(values);
    } catch (error) {
      const problem = readApiProblem(error);
      form.setFieldErrors(problem.fields);
      setFormError(problem.message);
    }
  }

  return { ...form, formError, submit };
}
