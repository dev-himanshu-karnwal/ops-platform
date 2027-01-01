import { Module } from '@nestjs/common';
import { AttemptsModule } from '../../common/attempts/attempts.module.js';
import { PasswordsModule } from '../../common/passwords/passwords.module.js';
import { AdminsModule } from '../admins/admins.module.js';
import { SessionsModule } from '../sessions/sessions.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { LoginLimiter } from './login-limiter.js';

@Module({
  imports: [AdminsModule, SessionsModule, PasswordsModule, AttemptsModule],
  controllers: [AuthController],
  providers: [AuthService, LoginLimiter],
})
export class AuthModule {}
