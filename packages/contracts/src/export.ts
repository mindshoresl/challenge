import { z } from 'zod';

export const MAX_EXPORT_IMAGES = 30;

/** Query strings only carry text. */
const flag = (fallback: 'true' | 'false') =>
  z
    .enum(['true', 'false'])
    .default(fallback)
    .transform((value) => value === 'true');

/** Query of `GET /collections/:id/export.pdf`. Notes are personal: left out unless asked for. */
export const exportQuerySchema = z.strictObject({
  includeNotes: flag('false'),
  includeAi: flag('true'),
});

export type ExportQuery = z.infer<typeof exportQuerySchema>;
