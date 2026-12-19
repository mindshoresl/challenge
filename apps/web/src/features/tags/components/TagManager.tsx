import { type Tag, TAG_MAX_LENGTH, updateTagRequestSchema } from '@orbita/contracts';
import { type FormEvent, useState } from 'react';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { useSchemaForm } from '../../../shared/hooks/useSchemaForm';
import { imagesLabel } from '../../../shared/image/imagesLabel';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Button } from '../../../shared/ui/Button';
import { Dialog } from '../../../shared/ui/Dialog';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { Input } from '../../../shared/ui/Input';
import { ListSkeleton } from '../../../shared/ui/Skeleton';
import { useToast } from '../../../shared/ui/Toast';
import { useDeleteTagMutation, useGetTagsQuery, useRenameTagMutation } from '../api';

export function TagManager() {
  const { currentData, isError, error, refetch } = useGetTagsQuery();
  const [renaming, setRenaming] = useState<Tag | null>(null);
  const [deleting, setDeleting] = useState<Tag | null>(null);

  return (
    <>
      <AsyncContent
        data={currentData}
        isError={isError}
        errorMessage={error ? readApiProblem(error).message : undefined}
        onRetry={() => void refetch()}
        loading={<ListSkeleton rows={5} />}
        isEmpty={(list) => list.items.length === 0}
        empty={
          <EmptyState
            title="Todavía no tienes tags"
            description="Agrégalos desde el detalle de una imagen."
          />
        }
      >
        {(list) => (
          <ul className="grid gap-3 lg:grid-cols-2">
            {list.items.map((tag) => (
              <li
                key={tag.id}
                className="rounded-card border-o-line bg-o-surface hover:border-o-field flex flex-wrap items-center gap-3 border p-4 transition-colors"
              >
                <span aria-hidden="true" className="text-o-accent font-semibold">
                  #
                </span>
                <span className="min-w-0 flex-1 font-semibold break-all">{tag.name}</span>
                <span className="text-o-muted text-sm">{imagesLabel(tag.count)}</span>
                <Button
                  variant="secondary"
                  aria-label={`Renombrar ${tag.name}`}
                  onClick={() => setRenaming(tag)}
                >
                  Renombrar
                </Button>
                <Button
                  variant="secondary"
                  className="hover:border-o-danger hover:bg-o-danger hover:text-o-void"
                  aria-label={`Eliminar ${tag.name}`}
                  onClick={() => setDeleting(tag)}
                >
                  Eliminar
                </Button>
              </li>
            ))}
          </ul>
        )}
      </AsyncContent>

      <Dialog open={renaming !== null} onClose={() => setRenaming(null)}>
        <Dialog.Title>Renombrar tag</Dialog.Title>
        <Dialog.Body>
          {renaming && <RenameForm tag={renaming} onDone={() => setRenaming(null)} />}
        </Dialog.Body>
      </Dialog>
      <DeleteTagDialog tag={deleting} onClose={() => setDeleting(null)} />
    </>
  );
}

function RenameForm({ tag, onDone }: { tag: Tag; onDone: () => void }) {
  const form = useSchemaForm(updateTagRequestSchema, { name: tag.name });
  const [rename, { isLoading, error }] = useRenameTagMutation();
  const toast = useToast();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const values = form.validate();
    if (!values) return;

    try {
      await rename({ id: tag.id, name: values.name }).unwrap();
      onDone();
      toast('Tag renombrado');
    } catch (failure) {
      form.setFieldErrors(readApiProblem(failure).fields);
    }
  }

  const problem = error ? readApiProblem(error) : undefined;

  return (
    <form onSubmit={submit} noValidate className="text-o-ink flex flex-col gap-4">
      <Input
        label="Nombre"
        maxLength={TAG_MAX_LENGTH}
        value={form.values.name}
        error={form.errors.name}
        onChange={(event) => form.setField('name', event.target.value)}
      />
      {/* A problem with the name already shows under the field. */}
      {problem && !problem.fields.name && (
        <p role="alert" className="text-o-danger text-sm">
          {problem.message}
        </p>
      )}
      <Dialog.Actions className="mt-2">
        <Button variant="secondary" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" busy={isLoading}>
          {isLoading ? 'Guardando…' : 'Guardar'}
        </Button>
      </Dialog.Actions>
    </form>
  );
}

function DeleteTagDialog({ tag, onClose }: { tag: Tag | null; onClose: () => void }) {
  const [deleteTag, { isLoading }] = useDeleteTagMutation();
  const toast = useToast();

  async function confirm(id: string) {
    try {
      await deleteTag(id).unwrap();
      toast('Tag eliminado');
    } catch (error) {
      toast(readApiProblem(error).message);
    }
    onClose();
  }

  return (
    <Dialog open={tag !== null} onClose={onClose}>
      {tag && (
        <>
          <Dialog.Title>Eliminar «{tag.name}»</Dialog.Title>
          <Dialog.Body>
            Se quita de todas las imágenes que lo tienen. Las imágenes no se borran.
          </Dialog.Body>
          <Dialog.Actions>
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={() => void confirm(tag.id)} busy={isLoading}>
              {isLoading ? 'Eliminando…' : 'Eliminar'}
            </Button>
          </Dialog.Actions>
        </>
      )}
    </Dialog>
  );
}
