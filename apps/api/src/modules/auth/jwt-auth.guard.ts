import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { AuthenticatedRequest } from '../../common/auth/authenticated-request.js';
import { IS_PUBLIC } from '../../common/auth/public.decorator.js';
import { unauthenticated } from '../../common/auth/unauthenticated.js';

const BEARER = /^Bearer (.+)$/;

/**
 * Registered as a global guard: a route is protected unless it says `@Public()`.
 * Forgetting an annotation closes access instead of opening it.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userId = await this.readUserId(request.headers.authorization);

    // On a public route a missing or expired token is just an anonymous visit.
    if (userId) request.user = { id: userId };
    else if (!isPublic) throw unauthenticated();

    return true;
  }

  private async readUserId(authorization = ''): Promise<string | null> {
    const token = BEARER.exec(authorization)?.[1];
    if (!token) return null;

    try {
      const payload = await this.jwt.verifyAsync<{ sub?: unknown }>(token, {
        algorithms: ['HS256'],
      });

      return typeof payload.sub === 'string' ? payload.sub : null;
    } catch {
      return null;
    }
  }
}
