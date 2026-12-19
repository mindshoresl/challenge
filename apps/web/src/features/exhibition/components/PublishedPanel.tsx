import { useState } from 'react';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { Button } from '../../../shared/ui/Button';
import { Dialog } from '../../../shared/ui/Dialog';
import { useToast } from '../../../shared/ui/Toast';
import { useWithdrawExhibitionMutation } from '../api';

/** The address of a published exhibition, and how to take it down. */
export function PublishedPanel({ collectionId, slug }: { collectionId: string; slug: string }) {
  const [confirming, setConfirming] = useState(false);
  const [withdraw, { isLoading }] = useWithdrawExhibitionMutation();
  const toast = useToast();
  const link = `${window.location.origin}/exhibiciones/${slug}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast('Enlace copiado');
    } catch {
      toast('No pudimos copiarlo. Selecciona el enlace y cópialo a mano');
    }
  }

  async function confirm() {
    try {
      await withdraw(collectionId).unwrap();
      toast('Exhibición retirada');
    } catch (error) {
      toast(readApiProblem(error).message);
    }
    setConfirming(false);
  }

  return (
    <section
      aria-label="Exhibición publicada"
      className="rounded-panel border-o-accent/60 bg-o-surface flex flex-col gap-3 border p-5"
    >
      <p className="font-medium">
        <span aria-hidden="true" className="text-o-accent">
          ●{' '}
        </span>
        Publicada. Cualquiera con este enlace puede verla:
      </p>
      <a
        href={link}
        target="_blank"
        rel="noreferrer"
        className="text-o-accent hover:text-o-accent-strong break-all underline underline-offset-4"
      >
        {link}
      </a>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={copy}>
          Copiar enlace
        </Button>
        <Button
          variant="secondary"
          className="hover:border-o-danger hover:bg-o-danger hover:text-o-void"
          onClick={() => setConfirming(true)}
        >
          Retirar
        </Button>
      </div>

      <Dialog open={confirming} onClose={() => setConfirming(false)}>
        <Dialog.Title>Retirar la exhibición</Dialog.Title>
        <Dialog.Body>El enlace deja de funcionar de inmediato. La colección no cambia.</Dialog.Body>
        <Dialog.Actions>
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirm} busy={isLoading}>
            {isLoading ? 'Retirando…' : 'Retirar'}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </section>
  );
}
