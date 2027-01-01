import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import type { Actor } from '../sessions/actor.js';
import { AdminRepository } from './admin.repository.js';

@Injectable()
export class AdminStatusService {
  constructor(private readonly admins: AdminRepository) {}

  /** Also logs them out everywhere. */
  async disable(by: Actor, id: string): Promise<void> {
    // The database refuses this too, so that one admin is always left.
    if (id === by.adminId) {
      throw new BadRequestException("You can't disable yourself.");
    }
    if (!(await this.admins.setActive(by, id, false))) {
      throw new ConflictException('This is not an active admin.');
    }
  }

  async enable(by: Actor, id: string): Promise<void> {
    if (!(await this.admins.setActive(by, id, true))) {
      throw new ConflictException('This is not a disabled admin.');
    }
  }
}
