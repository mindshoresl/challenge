import type { NasaImage } from '@orbita/contracts';
import { AiPanel, type AiPanelSession } from '../../../shared/ui/AiPanel';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { GenerateWithAi } from '../../../shared/ui/GenerateWithAi';
import { useComparisonAnalysis } from '../hooks/useComparisonAnalysis';
import { AnalysisContent } from './AnalysisContent';

export function AnalysisPanel({ images, ...session }: AiPanelSession & { images: NasaImage[] }) {
  return (
    <AiPanel
      title="Análisis comparativo"
      loginLabel="Inicia sesión para pedir el análisis con IA"
      {...session}
    >
      <Analysis images={images} />
    </AiPanel>
  );
}

function Analysis({ images }: { images: NasaImage[] }) {
  const { comparison, isGenerating, errorMessage, generate } = useComparisonAnalysis(
    images.map((image) => image.id),
  );

  return (
    <AsyncContent
      // Nothing is read on arrival: until the button is used, the answer is empty.
      data={comparison ?? null}
      isError={false}
      onRetry={generate}
      isEmpty={(data) => data === null}
      empty={
        <GenerateWithAi
          label="Analizar con IA"
          busyLabel="Comparando las imágenes"
          busyHint="La IA está mirando las imágenes. Puede tardar varios segundos."
          isGenerating={isGenerating}
          errorMessage={errorMessage}
          onGenerate={generate}
        />
      }
    >
      {(data) => data && <AnalysisContent comparison={data} images={images} />}
    </AsyncContent>
  );
}
