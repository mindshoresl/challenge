import { useSession } from '../features/auth';
import { CtaLink, Landing } from '../features/landing';
import { LinkButton } from '../shared/ui/Button';

export default function HomePage() {
  const { isAuthenticated } = useSession();

  // Everyone can look at the archive; whoever is not signed in is also invited to sign up.
  // Signing in stays in the header, so it is not repeated here.
  const actions = (
    <>
      <CtaLink to="/explorar">Ver las imágenes</CtaLink>
      {!isAuthenticated && (
        <LinkButton to="/registro" variant="secondary" size="lg">
          Crear cuenta gratis
        </LinkButton>
      )}
    </>
  );

  const closing = isAuthenticated ? undefined : (
    <>
      <CtaLink to="/registro" tone="outline">
        Crear mi cuenta
      </CtaLink>
      <LinkButton to="/login" variant="tertiary">
        Ya tengo cuenta
      </LinkButton>
    </>
  );

  return <Landing actions={actions} closing={closing} />;
}
