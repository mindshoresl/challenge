import { createContext, type ReactNode, use, useEffect, useId, useRef } from 'react';
import { DialogToasts } from './Toast';

const TitleIdContext = createContext('');

interface DialogProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** The native dialog element handles focus trapping and the Escape key. */
function Root({ open, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={titleId}
      className="rounded-panel border-o-line bg-o-raised text-o-ink shadow-o-card backdrop:bg-o-void/80 m-auto w-[min(92vw,34rem)] border p-6 backdrop:backdrop-blur-sm motion-safe:open:animate-o-pop sm:p-8"
    >
      <TitleIdContext value={titleId}>
        {open && (
          <>
            {children}
            <DialogToasts />
          </>
        )}
      </TitleIdContext>
    </dialog>
  );
}

function Title({ children }: { children: ReactNode }) {
  return (
    <h2 id={use(TitleIdContext)} className="font-display text-xl font-semibold tracking-tight">
      {children}
    </h2>
  );
}

function Body({ children }: { children: ReactNode }) {
  return <div className="text-o-muted mt-3">{children}</div>;
}

/**
 * The buttons of a dialog, always in one row: they share the width on a phone and sit to the
 * right from there up.
 */
function Actions({ children, className = 'mt-6' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex justify-end gap-3 *:flex-1 sm:*:flex-none ${className}`}>{children}</div>
  );
}

export const Dialog = Object.assign(Root, { Title, Body, Actions });
