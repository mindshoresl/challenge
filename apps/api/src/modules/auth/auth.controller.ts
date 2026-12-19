import { Body, Controller, Get, HttpCode, Inject, Post, Req, Res } from '@nestjs/common';
import {
  type LoginRequest,
  loginRequestSchema,
  type PublicUser,
  type RegisterRequest,
  registerRequestSchema,
  type SessionResponse,
} from '@orbita/contracts';
import type { Request, Response } from 'express';
import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import type { AuthUser } from '../../common/auth/authenticated-request.js';
import { Public } from '../../common/auth/public.decorator.js';
import { AppError } from '../../common/errors/app-error.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { ENV, type Env } from '../../config/env.js';
import { AuthRateLimited } from './auth-rate-limit.js';
import { AuthService, type AuthSession } from './auth.service.js';
import { clearRefreshCookie, readRefreshCookie, setRefreshCookie } from './refresh-cookie.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  @Public()
  @AuthRateLimited()
  @Post('register')
  async register(
    @Body(new ZodValidationPipe(registerRequestSchema)) body: RegisterRequest,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SessionResponse> {
    return this.respond(res, await this.auth.register(body));
  }

  @Public()
  @AuthRateLimited()
  @HttpCode(200)
  @Post('login')
  async login(
    @Body(new ZodValidationPipe(loginRequestSchema)) body: LoginRequest,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SessionResponse> {
    return this.respond(res, await this.auth.login(body));
  }

  @Public()
  @HttpCode(200)
  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SessionResponse> {
    try {
      return this.respond(res, await this.auth.refresh(readRefreshCookie(req)));
    } catch (error) {
      // A cookie that no longer works is of no use to the browser.
      if (error instanceof AppError && error.code === 'UNAUTHENTICATED') {
        clearRefreshCookie(res, this.env);
      }
      throw error;
    }
  }

  @Public()
  @HttpCode(204)
  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    await this.auth.logout(readRefreshCookie(req));
    clearRefreshCookie(res, this.env);
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser): Promise<PublicUser> {
    return this.auth.getProfile(user.id);
  }

  private respond(res: Response, session: AuthSession): SessionResponse {
    if (session.refreshToken) {
      setRefreshCookie(res, this.env, session.refreshToken.value, session.refreshToken.expiresAt);
    }

    return { accessToken: session.accessToken, user: session.user };
  }
}
