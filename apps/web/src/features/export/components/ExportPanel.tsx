import { MAX_EXPORT_IMAGES } from '@orbita/contracts';
import { useState } from 'react';
import { Button } from '../../../shared/ui/Button';
import { Dialog } from '../../../shared/ui/Dialog';
import { usePdfExport } from '../hooks/usePdfExport';

interface ExportPanelProps {
  collectionId: string;
  imageCount: number;
  onClose: () => void;
}

/** Content of the export dialog. It only exists while the dialog is open. */
export function ExportPanel({ collectionId, imageCount, onClose }: ExportPanelProps) {
  const [includeNotes, setIncludeNotes] = useState(false);
  const [includeAi, setIncludeAi] = useState(true);
  const { isGenerating, isDone, errorMessage, start, cancel } = usePdfExport(collectionId);

  return (
    <>
      <Dialog.Title>Exportar a PDF</Dialog.Title>
      <Dialog.Body>
        <div className="flex flex-col gap-3">
          <p>
            {imageCount > MAX_EXPORT_IMAGES
              ? `Se incluyen las primeras ${MAX_EXPORT_IMAGES} de ${imageCount} imágenes, en el orden de la colección.`
              : imageCount === 1
                ? 'Se incluye 1 imagen.'
                : `Se incluyen ${imageCount} imágenes.`}
          </p>
          <Option label="Incluir mis notas" checked={includeNotes} onChange={setIncludeNotes} />
          <Option
            label="Incluir el contexto con IA ya generado"
            checked={includeAi}
            onChange={setIncludeAi}
          />
          {isGenerating && (
            <div className="flex flex-col gap-2">
              <p>Generando el PDF. Puede tardar un minuto.</p>
              <span aria-hidden="true" className="o-progress block" />
            </div>
          )}
          {isDone && <p role="status">Listo: la descarga empezó.</p>}
          {errorMessage && (
            <p role="alert" className="text-o-danger">
              {errorMessage}
            </p>
          )}
        </div>
      </Dialog.Body>
      <Dialog.Actions>
        {isGenerating ? (
          <Button variant="secondary" onClick={cancel}>
            Cancelar
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose}>
              Cerrar
            </Button>
            <Button
              disabled={imageCount === 0}
              onClick={() => void start({ includeNotes, includeAi })}
            >
              Descargar PDF
            </Button>
          </>
        )}
      </Dialog.Actions>
    </>
  );
}

function Option({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="text-o-ink flex min-h-11 cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        className="accent-o-accent size-5"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}
