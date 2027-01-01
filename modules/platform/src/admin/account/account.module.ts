import { Module } from '@nestjs/common';
import { AttemptsModule } from '../../common/attempts/attempts.module.js';
import { PasswordsModule } from '../../common/passwords/passwords.module.js';
import { AdminsModule } from '../admins/admins.module.js';
import { SessionsModule } from '../sessions/sessions.module.js';
import { AccountController } from './account.controller.js';
import { ChangePasswordService } from './change-password.service.js';

@Module({
  imports: [AdminsModule, SessionsModule, PasswordsModule, AttemptsModule],
  controllers: [AccountController],
  providers: [ChangePasswordService],
})
export class AccountModule {}
