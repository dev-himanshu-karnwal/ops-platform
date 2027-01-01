import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Ip,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { getEnv } from '@ops/config';
import {
  type AdminSession,
  type ChangePassword,
  changePasswordSchema,
  type Login,
  loginSchema,
  type Me as MeResponse,
} from '@ops/contracts';
import type { CookieOptions, Request, Response } from 'express';
import { AuthService, type CurrentAdmin } from './auth.service.js';
import { AdminGuard, COOKIE, Me, readToken, SameSiteGuard } from './guards.js';
import { ZodPipe } from './zod.pipe.js';

// No end date: the browser drops it when it closes, and the database decides
// when the session ends.
const cookieOptions = (): CookieOptions => ({
  path: '/api/admin',
  httpOnly: true,
  sameSite: 'strict',
  secure: getEnv().COOKIE_SECURE,
});

@Controller('admin')
@UseGuards(SameSiteGuard)
export class LoginController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(204)
  async login(
    @Body(new ZodPipe(loginSchema)) body: Login,
    @Ip() ip: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const token = await this.auth.login(body, ip, req.headers['user-agent']);
    res.cookie(COOKIE, token, cookieOptions());
  }

  // Also works when the session has already ended.
  @Post('logout')
  @HttpCode(204)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const token = readToken(req);
    if (token) await this.auth.logout(token);
    res.clearCookie(COOKIE, cookieOptions());
  }
}

@Controller('admin/me')
@UseGuards(SameSiteGuard, AdminGuard)
export class MeController {
  constructor(private readonly auth: AuthService) {}

  @Get()
  me(@Me() me: CurrentAdmin): MeResponse {
    return { name: me.name, email: me.email };
  }

  @Post('password')
  @HttpCode(204)
  changePassword(
    @Me() me: CurrentAdmin,
    @Body(new ZodPipe(changePasswordSchema)) body: ChangePassword,
    @Ip() ip: string,
  ): Promise<void> {
    return this.auth.changePassword(me, body, ip);
  }

  @Get('sessions')
  sessions(@Me() me: CurrentAdmin): Promise<AdminSession[]> {
    return this.auth.sessions(me);
  }

  /** Every session except this one. */
  @Delete('sessions')
  @HttpCode(204)
  logoutOthers(@Me() me: CurrentAdmin, @Ip() ip: string): Promise<void> {
    return this.auth.logoutOthers(me, ip);
  }
}
