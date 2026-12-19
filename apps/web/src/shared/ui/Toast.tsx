import { AnimatePresence, m } from 'motion/react';
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

const DURATION_MS = 5000;

type ShowToast = (message: string) => void;

interface Toast {
  id: number;
  message: string;
}

const ToastContext = createContext<ShowToast | null>(null);
const DialogRegionContext = createContext<{
  toasts: Toast[];
  /** Says that a dialog is showing the toasts. Returns how to take it back. */
  register: () => () => void;
} | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [openDialogs, setOpenDialogs] = useState(0);
  const nextId = useRef(0);

  const showToast = useCallback<ShowToast>((message) => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, message }]);
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, DURATION_MS);
  }, []);

  const register = useCallback(() => {
    setOpenDialogs((count) => count + 1);
    return () => setOpenDialogs((count) => count - 1);
  }, []);

  return (
    <ToastContext value={showToast}>
      <DialogRegionContext value={{ toasts, register }}>{children}</DialogRegionContext>
      <Region toasts={openDialogs > 0 ? [] : toasts} />
    </ToastContext>
  );
}

/**
 * A modal dialog covers the rest of the page, so while one is open the toasts are shown
 * inside it.
 */
export function DialogToasts() {
  const region = use(DialogRegionContext);
  const register = region?.register;

  useEffect(() => register?.(), [register]);

  return region && <Region toasts={region.toasts} inDialog />;
}

/** Always rendered, so screen readers announce what is added to it. */
function Region({ toasts, inDialog = false }: { toasts: Toast[]; inDialog?: boolean }) {
  return (
    <div
      role="status"
      // Inside a dialog it takes its own place: floating there, it would cover the buttons.
      className={
        inDialog
          ? 'flex flex-col'
          : 'pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2'
      }
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <m.p
            key={toast.id}
            layout
            initial={{ y: 16, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            // In a dialog it reads as a message, not as one more button.
            className={
              inDialog
                ? 'bg-o-surface text-o-ink rounded-card mt-3 px-4 py-2 text-center text-sm'
                : 'border-o-accent/70 bg-o-raised text-o-ink shadow-o-card pointer-events-auto rounded-full border px-5 py-3'
            }
          >
            {toast.message}
          </m.p>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function useToast(): ShowToast {
  const showToast = use(ToastContext);
  if (!showToast) throw new Error('useToast needs a ToastProvider');
  return showToast;
}
