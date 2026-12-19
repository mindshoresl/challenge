import { readApiProblem } from '../../../shared/api/apiProblem';
import { useCreateComparisonMutation } from '../api';

export function useComparisonAnalysis(imageIds: string[]) {
  const [create, result] = useCreateComparisonMutation();

  return {
    comparison: result.data,
    isGenerating: result.isLoading,
    errorMessage: result.error ? readApiProblem(result.error).message : undefined,
    generate: () => void create(imageIds),
  };
}
