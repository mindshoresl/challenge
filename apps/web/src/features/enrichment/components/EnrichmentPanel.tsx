import { AI_CONTEXT_TITLE } from '@orbita/contracts';
import { AiPanel } from '../../../shared/ui/AiPanel';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { GenerateWithAi } from '../../../shared/ui/GenerateWithAi';
import { TextSkeleton } from '../../../shared/ui/Skeleton';
import { useEnrichment } from '../hooks/useEnrichment';
import { EnrichmentContent } from './EnrichmentContent';

/** Open to everyone: reading and generating the context of an image needs no account. */
export function EnrichmentPanel({ imageId }: { imageId: string }) {
  return (
    <AiPanel title={AI_CONTEXT_TITLE} ready>
      <Enrichment imageId={imageId} />
    </AiPanel>
  );
}

function Enrichment({ imageId }: { imageId: string }) {
  const { enrichment, isError, errorMessage, retry, generate, isGenerating, generationError } =
    useEnrichment(imageId);

  return (
    <AsyncContent
      data={enrichment}
      isError={isError}
      errorMessage={errorMessage}
      onRetry={retry}
      loading={<TextSkeleton lines={5} />}
      isEmpty={(data) => data === null}
      empty={
        <GenerateWithAi
          label="Generar contexto"
          busyLabel="Generando contexto"
          busyHint="La IA está mirando la imagen. Puede tardar varios segundos."
          isGenerating={isGenerating}
          errorMessage={generationError}
          onGenerate={generate}
        />
      }
    >
      {(data) => data && <EnrichmentContent enrichment={data} />}
    </AsyncContent>
  );
}
