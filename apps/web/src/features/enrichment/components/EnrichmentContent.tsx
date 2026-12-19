import type { ImageEnrichment } from '@orbita/contracts';

/** Model output is always rendered as plain text, never as HTML. */
export function EnrichmentContent({ enrichment }: { enrichment: ImageEnrichment }) {
  const { summary, curiosities, historicalContext, caveat } = enrichment.content;

  return (
    <div className="flex flex-col gap-3">
      <p>{summary}</p>
      <h3 className="font-semibold">Datos curiosos</h3>
      <ul className="list-disc pl-5">
        {curiosities.map((curiosity, index) => (
          <li key={index}>{curiosity}</li>
        ))}
      </ul>
      <h3 className="font-semibold">Contexto histórico</h3>
      <p>{historicalContext}</p>
      {caveat && <p className="text-o-muted text-sm">Para tener en cuenta: {caveat}</p>}
    </div>
  );
}
