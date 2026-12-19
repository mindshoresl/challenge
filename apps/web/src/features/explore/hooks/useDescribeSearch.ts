import { semanticSearchQuerySchema } from '@orbita/contracts';
import { useSearchParams } from 'react-router';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { useSearchByDescriptionQuery } from '../api';
import { readPage } from '../lib/readPage';

/** The description lives in the URL, like the filters of the other modes. */
export function useDescribeSearch() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q')?.trim() ?? '';
  const page = readPage(params);
  const input = { q, page: String(page) };
  const isValid = semanticSearchQuerySchema.safeParse(input).success;

  const request = useSearchByDescriptionQuery(new URLSearchParams(input).toString(), {
    skip: !isValid,
  });

  return {
    q,
    isValid,
    data: isValid ? request.currentData : undefined,
    isError: request.isError,
    errorMessage: request.error ? readApiProblem(request.error).message : undefined,
    retry: () => void request.refetch(),
    search: (text: string) => setParams({ mode: 'describe', q: text }),
    setPage: (next: number) => setParams({ mode: 'describe', q, page: String(next) }),
  };
}
