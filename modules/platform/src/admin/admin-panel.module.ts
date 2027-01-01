import { Module } from '@nestjs/common';
import { AccountModule } from './account/account.module.js';
import { ActivityModule } from './activity/activity.module.js';
import { AdminsModule } from './admins/admins.module.js';
import { AuthModule } from './auth/auth.module.js';
import { TenantsModule } from './tenants/tenants.module.js';
import { SessionsModule } from './sessions/sessions.module.js';

@Module({
  imports: [
    AuthModule,
    AccountModule,
    SessionsModule,
    TenantsModule,
    AdminsModule,
    ActivityModule,
  ],
})
export class AdminPanelModule {}
