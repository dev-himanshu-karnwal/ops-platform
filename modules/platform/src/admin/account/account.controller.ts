import {
  Body,
  Controller,
  Get,
  HttpCode,
  Ip,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  type ChangePassword,
  changePasswordSchema,
  type Me as MyAccount,
} from '@ops/contracts';
import { ZodPipe } from '../../common/validation/zod.pipe.js';
import { AdminOriginGuard } from '../sessions/admin-origin.guard.js';
import { AdminGuard } from '../sessions/admin.guard.js';
import type { CurrentAdmin } from '../sessions/current-admin.js';
import { Me } from '../sessions/me.decorator.js';
import { ChangePasswordService } from './change-password.service.js';

@Controller('admin/me')
@UseGuards(AdminOriginGuard, AdminGuard)
export class AccountController {
  constructor(private readonly passwords: ChangePasswordService) {}

  @Get()
  me(@Me() { name, email }: CurrentAdmin): MyAccount {
    return { name, email };
  }

  @Post('password')
  @HttpCode(204)
  changePassword(
    @Me() me: CurrentAdmin,
    @Body(new ZodPipe(changePasswordSchema)) body: ChangePassword,
    @Ip() ip: string,
  ): Promise<void> {
    return this.passwords.change(me, body, ip);
  }
}
