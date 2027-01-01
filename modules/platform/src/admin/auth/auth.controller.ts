import {
  Body,
  Controller,
  Headers,
  HttpCode,
  Ip,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { type Login, loginSchema } from '@ops/contracts';
import type { Request, Response } from 'express';
import { ZodPipe } from '../../common/validation/zod.pipe.js';
import { AdminOriginGuard } from '../sessions/admin-origin.guard.js';
import {
  clearSessionCookie,
  readSessionCookie,
  setSessionCookie,
} from '../sessions/session-cookie.js';
import { AuthService } from './auth.service.js';

@Controller('admin')
@UseGuards(AdminOriginGuard)
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(204)
  async login(
    @Body(new ZodPipe(loginSchema)) body: Login,
    @Ip() ip: string,
    @Headers('user-agent') userAgent: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    setSessionCookie(res, await this.auth.login(body, ip, userAgent));
  }

  // Also works when the session has already ended.
  @Post('logout')
  @HttpCode(204)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const token = readSessionCookie(req);
    if (token) await this.auth.logout(token);
    clearSessionCookie(res);
  }
}
