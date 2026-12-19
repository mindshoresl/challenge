import { readApiProblem } from '../../../shared/api/apiProblem';
import { imagesLabel } from '../../../shared/image/imagesLabel';
import { Button } from '../../../shared/ui/Button';
import { Dialog } from '../../../shared/ui/Dialog';
import { useToast } from '../../../shared/ui/Toast';
import { useDeleteCollectionMutation } from '../api';

interface DeleteCollectionDialogProps {
  open: boolean;
  id: string;
  name: string;
  imageCount: number;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteCollectionDialog({
  open,
  id,
  name,
  imageCount,
  onClose,
  onDeleted,
}: DeleteCollectionDialogProps) {
  const [deleteCollection, { isLoading }] = useDeleteCollectionMutation();
  const toast = useToast();

  async function confirm() {
    try {
      await deleteCollection(id).unwrap();
      onClose();
      toast('Colección eliminada');
      onDeleted?.();
    } catch (error) {
      onClose();
      toast(readApiProblem(error).message);
    }
  }

  return (
    <Dialog open={open} onClose={onClose}>
      <Dialog.Title>Eliminar «{name}»</Dialog.Title>
      <Dialog.Body>
        Contiene {imagesLabel(imageCount)}. Se borran la colección y sus notas. Esta acción no se
        puede deshacer.
      </Dialog.Body>
      <Dialog.Actions>
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button variant="danger" onClick={confirm} busy={isLoading}>
          {isLoading ? 'Eliminando…' : 'Eliminar'}
        </Button>
      </Dialog.Actions>
    </Dialog>
  );
}
