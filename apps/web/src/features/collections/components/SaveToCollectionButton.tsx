import { useState } from 'react';
import { Button, LinkButton } from '../../../shared/ui/Button';
import { Dialog } from '../../../shared/ui/Dialog';
import { CollectionPicker } from './CollectionPicker';

interface SaveToCollectionButtonProps {
  imageId: string;
  savedIn?: string[];
  /** Given for a visitor without session: saving takes them to sign in. */
  loginHref?: string;
  disabled?: boolean;
}

export function SaveToCollectionButton({
  imageId,
  savedIn = [],
  loginHref,
  disabled,
}: SaveToCollectionButtonProps) {
  const [open, setOpen] = useState(false);

  if (loginHref) {
    return (
      <LinkButton to={loginHref} variant="secondary">
        Guardar
      </LinkButton>
    );
  }

  return (
    <>
      <Button
        variant="secondary"
        className={savedIn.length > 0 ? 'border-o-accent text-o-accent-strong' : ''}
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        {savedIn.length > 0 && <span aria-hidden="true">✓</span>}
        {savedIn.length > 0 ? 'Guardada' : 'Guardar'}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)}>
        <Dialog.Title>Guardar en colecciones</Dialog.Title>
        <Dialog.Body>
          <CollectionPicker imageId={imageId} savedIn={savedIn} onDone={() => setOpen(false)} />
        </Dialog.Body>
      </Dialog>
    </>
  );
}
