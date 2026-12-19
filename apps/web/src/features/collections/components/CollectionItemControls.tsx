import { type CollectionItem, NOTE_MAX_LENGTH } from '@orbita/contracts';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../shared/ui/Button';
import { Textarea } from '../../../shared/ui/Textarea';

interface CollectionItemControlsProps {
  item: CollectionItem;
  total: number;
  /** False while only part of the collection is on screen. */
  canMove?: boolean;
  onMove: (position: number) => void;
  onSaveNote: (note: string) => void;
  onRemove: () => void;
}

export function CollectionItemControls({
  item,
  total,
  canMove = true,
  onMove,
  onSaveNote,
  onRemove,
}: CollectionItemControlsProps) {
  const [note, setNote] = useState(item.note);
  const { title } = item.image;
  const up = useRef<HTMLButtonElement>(null);
  const down = useRef<HTMLButtonElement>(null);
  const moved = useRef<'up' | 'down' | null>(null);

  // Moving the card in the list can drop the focus: it goes back to the button just used.
  useEffect(() => {
    if (moved.current) (moved.current === 'up' ? up : down).current?.focus();
    moved.current = null;
  }, [item.position]);

  function move(direction: 'up' | 'down') {
    const target = item.position + (direction === 'up' ? -1 : 1);
    if (target < 0 || target >= total) return;

    moved.current = direction;
    onMove(target);
  }

  return (
    <div className="flex w-full flex-col gap-2">
      {canMove && (
        <>
          <p className="sr-only" role="status">
            Posición {item.position + 1} de {total}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {/* `aria-disabled` keeps the button focusable at both ends of the list. */}
            <Button
              ref={up}
              variant="secondary"
              className="aria-disabled:opacity-50"
              aria-disabled={item.position === 0}
              aria-label={`Subir ${title}`}
              onClick={() => move('up')}
            >
              Subir
            </Button>
            <Button
              ref={down}
              variant="secondary"
              className="aria-disabled:opacity-50"
              aria-disabled={item.position === total - 1}
              aria-label={`Bajar ${title}`}
              onClick={() => move('down')}
            >
              Bajar
            </Button>
          </div>
        </>
      )}
      <Textarea
        label="Nota"
        maxLength={NOTE_MAX_LENGTH}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      {note.trim() !== item.note && (
        <Button onClick={() => onSaveNote(note.trim())}>Guardar nota</Button>
      )}
      <Button
        variant="secondary"
        className="hover:border-o-danger hover:bg-o-danger hover:text-o-void"
        onClick={onRemove}
        aria-label={`Quitar ${title}`}
      >
        Quitar
      </Button>
    </div>
  );
}
