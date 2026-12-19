import type { CreateCollectionRequest } from '@orbita/contracts';
import { Dialog } from '../../../shared/ui/Dialog';
import { CollectionForm } from './CollectionForm';

interface EditCollectionDialogProps {
  open: boolean;
  title: string;
  submitLabel: string;
  initial?: CreateCollectionRequest;
  onSubmit: (values: CreateCollectionRequest) => Promise<void>;
  onClose: () => void;
}

/** Creating and editing are the same form inside a dialog. */
export function EditCollectionDialog({ open, title, onClose, ...form }: EditCollectionDialogProps) {
  return (
    <Dialog open={open} onClose={onClose}>
      <Dialog.Title>{title}</Dialog.Title>
      <Dialog.Body>
        <CollectionForm {...form} onCancel={onClose} />
      </Dialog.Body>
    </Dialog>
  );
}
