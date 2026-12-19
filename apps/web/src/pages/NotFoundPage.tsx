import { LinkButton } from '../shared/ui/Button';
import { EmptyState } from '../shared/ui/EmptyState';

export default function NotFoundPage() {
  return (
    <EmptyState
      title="Esta página no existe"
      description="Revisa la dirección o vuelve al inicio."
      action={<LinkButton to="/">Ir al inicio</LinkButton>}
    />
  );
}
