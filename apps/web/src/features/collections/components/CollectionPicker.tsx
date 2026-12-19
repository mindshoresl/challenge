import type { CollectionSummary } from '@orbita/contracts';
import { useState } from 'react';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Button } from '../../../shared/ui/Button';
import { Dialog } from '../../../shared/ui/Dialog';
import { ListSkeleton } from '../../../shared/ui/Skeleton';
import { useCollectionPicker } from '../hooks/useCollectionPicker';
import { CollectionForm } from './CollectionForm';

interface CollectionPickerProps {
  imageId: string;
  /** Collections that already hold the image. */
  savedIn: string[];
  onDone: () => void;
}

export function CollectionPicker({ imageId, savedIn, onDone }: CollectionPickerProps) {
  // With the form open, «Listo» moves next to its button, so both stay in one row.
  const [creating, setCreating] = useState(false);
  const { data, isError, retry, saveError, setSaved, createAndSave } = useCollectionPicker(imageId);

  return (
    <div className="flex flex-col gap-4">
      <AsyncContent
        data={data}
        isError={isError}
        onRetry={retry}
        errorMessage="No pudimos cargar tus colecciones."
        loading={<ListSkeleton rows={3} />}
        isEmpty={(list) => list.items.length === 0}
        empty={<p>Todavía no tienes colecciones. Crea la primera.</p>}
      >
        {(list) => <Options items={list.items} savedIn={savedIn} onToggle={setSaved} />}
      </AsyncContent>

      {saveError && (
        <p role="alert" className="text-o-danger text-sm">
          {saveError}
        </p>
      )}

      <details className="group" onToggle={(event) => setCreating(event.currentTarget.open)}>
        <summary className="text-o-accent hover:text-o-accent-strong flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-open:rotate-45"
          >
            +
          </span>
          Nueva colección
        </summary>
        <CollectionForm
          // A new collection empties the form, ready for another one.
          key={data?.items.length}
          submitLabel="Crear y guardar"
          onSubmit={createAndSave}
          onCancel={creating ? onDone : undefined}
          cancelLabel="Listo"
        />
      </details>

      {!creating && (
        <Dialog.Actions className="mt-2">
          <Button onClick={onDone}>Listo</Button>
        </Dialog.Actions>
      )}
    </div>
  );
}

interface OptionsProps {
  items: CollectionSummary[];
  savedIn: string[];
  onToggle: (collectionId: string, saved: boolean) => void;
}

function Options({ items, savedIn, onToggle }: OptionsProps) {
  return (
    <ul className="text-o-ink flex max-h-64 flex-col gap-1 overflow-y-auto">
      {items.map((collection) => (
        <li key={collection.id}>
          <label className="hover:bg-o-surface flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-2">
            <input
              type="checkbox"
              className="accent-o-accent size-5"
              checked={savedIn.includes(collection.id)}
              onChange={(event) => onToggle(collection.id, event.target.checked)}
            />
            <span className="min-w-0 break-words">{collection.name}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}
