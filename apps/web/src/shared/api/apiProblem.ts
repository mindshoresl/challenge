import { errorResponseSchema } from '@orbita/contracts';

export interface ApiProblem {
  message: string;
  /** Messages by field name, when the server says which fields are wrong. */
  fields: Record<string, string>;
}

const NO_CONNECTION = 'No pudimos conectar con el servidor. Inténtalo de nuevo en un momento.';
const UNEXPECTED = 'Algo salió mal. Inténtalo de nuevo.';

/** Turns whatever an RTK Query call rejected with into something a form can show. */
export function readApiProblem(error: unknown): ApiProblem {
  const data = typeof error === 'object' && error !== null && 'data' in error ? error.data : null;
  const parsed = errorResponseSchema.safeParse(data);

  if (parsed.success) {
    const { message, details } = parsed.data.error;
    const fields: Record<string, string> = {};
    for (const detail of details) fields[detail.path] ??= detail.message;

    return { message, fields };
  }

  const status =
    typeof error === 'object' && error !== null && 'status' in error ? error.status : null;
  const offline = status === 'FETCH_ERROR' || status === 'TIMEOUT_ERROR';

  return { message: offline ? NO_CONNECTION : UNEXPECTED, fields: {} };
}
