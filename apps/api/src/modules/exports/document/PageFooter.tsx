import { Text } from '@react-pdf/renderer';
import { styles } from './theme.js';

/** `fixed` repeats it when a sheet continues on another page. */
export function PageFooter({ name }: { name: string }) {
  return (
    <Text
      fixed
      style={styles.footer}
      render={({ pageNumber, totalPages }) => `${name} · Página ${pageNumber} de ${totalPages}`}
    />
  );
}
