const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeZone: 'UTC' });

/** NASA dates are UTC: converting them to local time would move some to another day. */
export function formatDate(iso: string): string {
  return formatter.format(new Date(iso));
}
