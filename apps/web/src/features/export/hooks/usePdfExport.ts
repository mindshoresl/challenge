import type { ExportQuery } from '@orbita/contracts';
import { useEffect, useRef } from 'react';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { useExportCollectionMutation } from '../api';
import { saveFile } from '../lib/saveFile';

/** Downloads with the current session. Leaving the screen cancels the request. */
export function usePdfExport(collectionId: string) {
  const [request, { isLoading, isSuccess, error, reset }] = useExportCollectionMutation();
  const running = useRef<{ abort: () => void } | null>(null);

  useEffect(() => () => running.current?.abort(), []);

  async function start(options: ExportQuery) {
    const call = request({ id: collectionId, ...options });
    running.current = call;
    const result = await call;
    if ('data' in result && result.data) saveFile(result.data.url, result.data.filename);
  }

  function cancel() {
    running.current?.abort();
    reset();
  }

  return {
    isGenerating: isLoading,
    isDone: isSuccess,
    errorMessage: error ? readApiProblem(error).message : null,
    start,
    cancel,
  };
}
