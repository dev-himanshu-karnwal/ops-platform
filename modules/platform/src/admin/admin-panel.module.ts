import { Module } from '@nestjs/common';
import { AccountModule } from './account/account.module.js';
import { AuthModule } from './auth/auth.module.js';
import { SessionsModule } from './sessions/sessions.module.js';

@Module({ imports: [AuthModule, AccountModule, SessionsModule] })
export class AdminPanelModule {}
