import {
  type Exhibition,
  MAX_EXHIBITION_IMAGES,
  MIN_EXHIBITION_IMAGES,
  type NasaImage,
} from '@orbita/contracts';
import { useState } from 'react';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Button } from '../../../shared/ui/Button';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { GenerateWithAi } from '../../../shared/ui/GenerateWithAi';
import { SegmentedControl } from '../../../shared/ui/SegmentedControl';
import { TextSkeleton } from '../../../shared/ui/Skeleton';
import { useGetExhibitionQuery } from '../api';
import { useExhibitionEditor } from '../hooks/useExhibitionEditor';
import { ExhibitionForm } from './ExhibitionForm';
import { ExhibitionTour } from './ExhibitionTour';
import { PublishedPanel } from './PublishedPanel';

const MODES = [
  { value: 'edit', label: 'Editar' },
  { value: 'preview', label: 'Vista previa' },
] as const;

interface ExhibitionEditorProps {
  collectionId: string;
  images: NasaImage[];
}

export function ExhibitionEditor({ collectionId, images }: ExhibitionEditorProps) {
  const { currentData, isError, error, refetch } = useGetExhibitionQuery(collectionId);

  return (
    <AsyncContent
      data={currentData}
      isError={isError}
      errorMessage={error ? readApiProblem(error).message : undefined}
      onRetry={() => void refetch()}
      loading={<TextSkeleton lines={4} />}
    >
      {(saved) => (
        <>
          {saved && <PublishedPanel collectionId={collectionId} slug={saved.slug} />}
          {images.length < MIN_EXHIBITION_IMAGES || images.length > MAX_EXHIBITION_IMAGES ? (
            <EmptyState
              title={`Una exhibición lleva entre ${MIN_EXHIBITION_IMAGES} y ${MAX_EXHIBITION_IMAGES} imágenes`}
              description={`Esta colección tiene ${images.length}. Agrega o quita imágenes, o usa otra colección.`}
            />
          ) : (
            <Workspace collectionId={collectionId} images={images} saved={saved} />
          )}
        </>
      )}
    </AsyncContent>
  );
}

function Workspace({
  collectionId,
  images,
  saved,
}: ExhibitionEditorProps & { saved: Exhibition | null }) {
  const [mode, setMode] = useState<(typeof MODES)[number]['value']>('edit');
  const editor = useExhibitionEditor(collectionId, images, saved);

  return (
    <div className="flex flex-col gap-6">
      <SegmentedControl label="Vista" options={MODES} value={mode} onChange={setMode} />

      {mode === 'edit' ? (
        <>
          <div className="rounded-panel border-o-nebula/60 bg-o-surface/60 flex flex-col gap-3 border border-dashed p-5">
            <p className="text-o-muted text-sm">
              Puedes escribir todo a mano o pedir una propuesta, que reemplaza lo escrito. A la IA
              se le envían el nombre de la colección y los datos de NASA. Tus notas no se envían.
            </p>
            <GenerateWithAi
              label="Proponer con IA"
              busyLabel="Preparando la propuesta"
              busyHint="Puede tardar unos segundos."
              isGenerating={editor.isProposing}
              errorMessage={editor.proposalError}
              onGenerate={() => void editor.propose()}
            />
          </div>
          <ExhibitionForm {...editor} />
        </>
      ) : (
        <ExhibitionTour
          className="rounded-panel border-o-line bg-o-void h-[75dvh] overflow-hidden border"
          exhibition={{
            title: editor.title,
            introduction: editor.introduction,
            aiAssisted: editor.aiAssisted,
            items: editor.items,
          }}
        />
      )}

      <Button
        size="lg"
        className="self-start"
        disabled={editor.isProposing}
        busy={editor.isPublishing}
        onClick={() => void editor.publish()}
      >
        {editor.isPublishing ? 'Publicando…' : saved ? 'Publicar cambios' : 'Publicar'}
      </Button>
    </div>
  );
}
