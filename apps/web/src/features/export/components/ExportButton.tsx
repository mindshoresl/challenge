import { useState } from 'react';
import { Button } from '../../../shared/ui/Button';
import { Dialog } from '../../../shared/ui/Dialog';
import { ExportPanel } from './ExportPanel';

export function ExportButton({
  collectionId,
  imageCount,
}: {
  collectionId: string;
  imageCount: number;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Exportar PDF
      </Button>
      <Dialog open={open} onClose={close}>
        <ExportPanel collectionId={collectionId} imageCount={imageCount} onClose={close} />
      </Dialog>
    </>
  );
}
