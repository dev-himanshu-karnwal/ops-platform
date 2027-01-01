import { Module } from '@nestjs/common';
import { PasswordsModule } from '../../common/passwords/passwords.module.js';
import { SessionsModule } from '../sessions/sessions.module.js';
import { AdminStatusController } from './admin-status.controller.js';
import { AdminStatusService } from './admin-status.service.js';
import { AdminRepository } from './admin.repository.js';
import { AdminsController } from './admins.controller.js';
import { AdminsService } from './admins.service.js';
import { CreateAdminService } from './create-admin.service.js';

@Module({
  imports: [PasswordsModule, SessionsModule],
  controllers: [AdminsController, AdminStatusController],
  providers: [
    AdminRepository,
    AdminsService,
    AdminStatusService,
    CreateAdminService,
  ],
  exports: [AdminRepository, CreateAdminService],
})
export class AdminsModule {}
