import { z } from 'zod';

// Zod tries `new Function` to speed up validation. The content security policy forbids it and
// reports the attempt, so it is turned off. Import this before anything that builds a schema.
z.config({ jitless: true });
