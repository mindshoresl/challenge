import { LightbulbIcon, SparklesIcon, RefreshCwIcon } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/ui/spinner';
import type { SearchItem } from '@/entities/search/types';
import type { EnrichedContent, EnrichStatus } from '@/entities/enrichment/types';

interface EnrichmentSectionProps {
  item: SearchItem;
  status: EnrichStatus;
  received: string[];
  content: EnrichedContent | null;
  onGenerate: (item: SearchItem) => void;
}

export function EnrichmentSection({
  item,
  status,
  received,
  content,
  onGenerate,
}: EnrichmentSectionProps) {
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <SparklesIcon className="size-3.5" />
        Curiosidades
      </h3>

      {status === 'idle' && (
        <Button variant="outline" size="sm" onClick={() => onGenerate(item)}>
          <SparklesIcon className="size-3.5" />
          Generar curiosidades con IA
        </Button>
      )}

      {status === 'loading' && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner className="size-4" />
          Generando curiosidades…
        </div>
      )}

      {status === 'streaming' && (
        <div className="space-y-3 text-sm leading-relaxed">
          {received.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <LightbulbIcon className="size-3.5" />
                Datos curiosos
              </p>
              {received.map((chunk, i) => (
                <p key={i} className="mb-1">
                  {chunk}
                </p>
              ))}
            </div>
          )}
          <div className="flex items-center gap-1 text-xs text-muted-foreground/60">
            <span className="inline-block size-1.5 rounded-full bg-primary/60 animate-pulse" />
            Generando…
          </div>
        </div>
      )}

      {status === 'complete' && content && (
        <div className="space-y-4 text-sm leading-relaxed">
          {content.funFacts.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <LightbulbIcon className="size-3.5" />
                Datos curiosos
              </p>
              <ol className="list-inside list-decimal space-y-1">
                {content.funFacts.map((fact, i) => (
                  <li key={i}>{fact}</li>
                ))}
              </ol>
            </div>
          )}
          {content.historicalContext && (
            <div>
              <p className="mb-1 text-xs font-medium text-muted-foreground">Contexto histórico</p>
              <p>{content.historicalContext}</p>
            </div>
          )}
        </div>
      )}

      {status === 'error' && (
        <div className="space-y-2">
          <p className="text-sm text-destructive">
            No se pudieron generar curiosidades en este momento.
          </p>
          <Button variant="outline" size="sm" onClick={() => onGenerate(item)}>
            <RefreshCwIcon className="size-3.5" />
            Reintentar
          </Button>
        </div>
      )}
    </section>
  );
}
