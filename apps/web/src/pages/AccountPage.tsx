import { useNavigate } from 'react-router';
import { useSession } from '../features/auth';
import { Button } from '../shared/ui/Button';
import { PageHeader } from '../shared/ui/PageHeader';

export default function AccountPage() {
  const { user, signOut } = useSession();
  const navigate = useNavigate();

  async function leave() {
    await signOut();
    await navigate('/');
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow="Cuenta" title="Tu cuenta" />
      <div className="flex max-w-xl flex-col gap-6">
        <dl className="rounded-panel border-o-line bg-o-surface flex flex-col gap-4 border p-6">
          <div className="flex flex-col gap-1">
            <dt className="text-o-muted text-sm">Nombre</dt>
            <dd className="text-lg font-semibold">{user?.displayName}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-o-muted text-sm">Correo electrónico</dt>
            <dd className="break-all">{user?.email}</dd>
          </div>
        </dl>
        <Button variant="secondary" onClick={leave} className="self-start">
          Cerrar sesión
        </Button>
      </div>
    </div>
  );
}
