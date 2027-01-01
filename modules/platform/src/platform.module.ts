import { Module } from '@nestjs/common';
import { Attempts } from './super-admin/attempts.js';
import {
  LoginController,
  MeController,
} from './super-admin/auth.controller.js';
import { AuthService } from './super-admin/auth.service.js';

@Module({
  controllers: [LoginController, MeController],
  providers: [AuthService, Attempts],
})
export class PlatformModule {}
