import { NavLink } from 'react-router';
import { navLinkClass } from '../../../shared/ui/navLinkClass';
import { useSession } from '../hooks/useSession';

/** The invitation to sign up stands out from the rest of the menu, with its own border. */
const callClass = ({ isActive }: { isActive: boolean }) =>
  `${navLinkClass({ isActive })} lg:border lg:border-o-accent lg:text-o-accent lg:hover:bg-o-accent lg:hover:text-o-canvas`;

/** Account links for the header. Empty until the session is known, so nothing flickers. */
export function AuthNav() {
  const { status, user } = useSession();

  if (status === 'authenticated' && user) {
    return (
      <li>
        <NavLink to="/cuenta" className={navLinkClass}>
          {user.displayName}
        </NavLink>
      </li>
    );
  }

  if (status === 'anonymous') {
    return (
      <>
        <li>
          <NavLink to="/login" className={navLinkClass}>
            Iniciar sesión
          </NavLink>
        </li>
        <li>
          <NavLink to="/registro" className={callClass}>
            Crear cuenta
          </NavLink>
        </li>
      </>
    );
  }

  return null;
}
