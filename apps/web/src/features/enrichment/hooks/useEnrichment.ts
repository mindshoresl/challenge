import { readApiProblem } from '../../../shared/api/apiProblem';
import { useGenerateEnrichmentMutation, useGetEnrichmentQuery } from '../api';

export function useEnrichment(imageId: string) {
  const query = useGetEnrichmentQuery(imageId);
  const [generate, generation] = useGenerateEnrichmentMutation();

  return {
    enrichment: query.currentData,
    isError: query.isError,
    errorMessage: query.error ? readApiProblem(query.error).message : undefined,
    retry: () => void query.refetch(),
    generate: () => void generate(imageId),
    isGenerating: generation.isLoading,
    generationError: generation.error ? readApiProblem(generation.error).message : undefined,
  };
}
