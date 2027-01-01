import { Injectable } from '@nestjs/common';
import type { Admin } from '@ops/contracts';
import { AdminRepository } from './admin.repository.js';

@Injectable()
export class AdminsService {
  constructor(private readonly admins: AdminRepository) {}

  async list(myId: string): Promise<Admin[]> {
    const admins = await this.admins.list();
    return admins.map((admin) => ({
      ...admin,
      lastLoginAt: admin.lastLoginAt?.toISOString() ?? null,
      isMe: admin.id === myId,
    }));
  }
}
