import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { ErrorCode, ErrorDetail, ErrorResponse } from '@orbita/contracts';
import type { Request, Response } from 'express';
import { AppError } from './app-error.js';

const STATUS_BY_CODE: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHENTICATED: 401,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  AI_INVALID_RESPONSE: 502,
  NASA_INVALID_RESPONSE: 502,
  NASA_UNAVAILABLE: 503,
  AI_UNAVAILABLE: 503,
  AI_QUOTA_EXCEEDED: 503,
  INTERNAL_ERROR: 500,
};

/** Client errors raised by NestJS or Express, outside our own code. */
const FRAMEWORK_ERRORS: Record<number, { code: ErrorCode; message: string }> = {
  401: { code: 'UNAUTHENTICATED', message: 'Se necesita iniciar sesión' },
  404: { code: 'NOT_FOUND', message: 'El recurso no existe' },
  409: { code: 'CONFLICT', message: 'El recurso ya existe' },
  429: {
    code: 'RATE_LIMITED',
    message: 'Demasiadas solicitudes. Inténtalo de nuevo en un momento',
  },
};

interface ErrorDescription {
  status: number;
  code: ErrorCode;
  message: string;
  details: ErrorDetail[];
}

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const requestId = String(http.getRequest<Request>().id ?? '');
    const { status, code, message, details } = describe(exception);

    if (status >= 500) {
      const trace = exception instanceof Error ? exception.stack : String(exception);
      this.logger.error(`${code} (requestId ${requestId})`, trace);
    }

    const body: ErrorResponse = { error: { code, message, details, requestId } };
    http.getResponse<Response>().status(status).json(body);
  }
}

function describe(exception: unknown): ErrorDescription {
  if (exception instanceof AppError) {
    const { code, message, details } = exception;
    return { status: STATUS_BY_CODE[code], code, message, details };
  }

  const status = frameworkStatus(exception);

  if (status >= 400 && status < 500) {
    const known = FRAMEWORK_ERRORS[status] ?? {
      code: 'VALIDATION_ERROR',
      message: 'La solicitud no es válida',
    };
    return { status, ...known, details: [] };
  }

  return {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'Ocurrió un error inesperado',
    details: [],
  };
}

function frameworkStatus(exception: unknown): number {
  if (exception instanceof HttpException) {
    return exception.getStatus();
  }

  // Body parser errors are not HttpException, but they carry a status.
  if (exception instanceof Error && 'status' in exception && typeof exception.status === 'number') {
    return exception.status;
  }

  return 500;
}
