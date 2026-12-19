import { EnrichmentPanel } from '../features/enrichment';
import { ImageTags } from '../features/tags';
import { useAiPanelSession } from './useAiPanelSession';

/** Joins the session with what the detail page shows under the NASA data. */
export function ImageContext({ imageId }: { imageId: string }) {
  const session = useAiPanelSession();

  return (
    <>
      {/* Tags belong to each person; the context with AI is shared and open to everyone. */}
      {session.ready && <ImageTags key={`tags-${imageId}`} imageId={imageId} />}
      <EnrichmentPanel key={imageId} imageId={imageId} />
    </>
  );
}
