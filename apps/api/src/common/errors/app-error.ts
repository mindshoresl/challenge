import type { ErrorCode, ErrorDetail } from '@orbita/contracts';

/** Domain error thrown by services. The global filter translates it to HTTP. */
export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details: ErrorDetail[] = [],
  ) {
    super(message);
    this.name = 'AppError';
  }
}
