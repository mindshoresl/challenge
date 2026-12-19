import type { CreateCollectionRequest } from '@orbita/contracts';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { useCreateCollectionMutation, useGetCollectionsQuery } from '../api';

export function useCollectionList() {
  const { data, isError, error, refetch } = useGetCollectionsQuery();
  const [createCollection] = useCreateCollectionMutation();

  return {
    data,
    isError,
    errorMessage: error ? readApiProblem(error).message : undefined,
    retry: () => void refetch(),
    /** Rejects with the API error, so the form can show it. */
    create: (values: CreateCollectionRequest) => createCollection(values).unwrap(),
  };
}
