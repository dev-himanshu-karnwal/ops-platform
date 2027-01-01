import { Module } from '@nestjs/common';
import { SessionRepository } from './session.repository.js';
import { SessionService } from './session.service.js';
import { SessionsController } from './sessions.controller.js';

@Module({
  controllers: [SessionsController],
  providers: [SessionRepository, SessionService],
  // `AdminGuard` needs it in every module that uses the guard.
  exports: [SessionService],
})
export class SessionsModule {}
