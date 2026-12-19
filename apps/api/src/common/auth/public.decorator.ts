import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

/** Opts a route out of the global JWT guard. Without it, every route requires a session. */
export const Public = () => SetMetadata(IS_PUBLIC, true);
