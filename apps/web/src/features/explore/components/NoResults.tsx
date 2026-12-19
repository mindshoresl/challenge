import { LinkButton } from '../../../shared/ui/Button';
import { EmptyState } from '../../../shared/ui/EmptyState';

const SUGGESTIONS = [
  { label: 'Nebulosas', to: '/explorar?q=nebula' },
  { label: 'Apolo 11', to: '/explorar?q=apollo+11' },
  {
    label: 'Perseverance, sol 1000',
    to: '/explorar?mode=mars&rover=perseverance&camera=MCZ_LEFT&sol=1000',
  },
];

export function NoResults() {
  return (
    <EmptyState
      title="No encontramos imágenes"
      description="El archivo de NASA está en inglés: prueba con palabras en ese idioma o quita algún filtro."
      action={
        <ul className="flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <li key={suggestion.to}>
              <LinkButton to={suggestion.to} variant="secondary">
                {suggestion.label}
              </LinkButton>
            </li>
          ))}
        </ul>
      }
    />
  );
}
