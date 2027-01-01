import { Module } from '@nestjs/common';
import { PasswordsModule } from '../../common/passwords/passwords.module.js';
import { AdminRepository } from './admin.repository.js';
import { CreateAdminService } from './create-admin.service.js';

@Module({
  imports: [PasswordsModule],
  providers: [AdminRepository, CreateAdminService],
  exports: [AdminRepository, CreateAdminService],
})
export class AdminsModule {}
