import { ConflictException, Injectable } from '@nestjs/common';
import type { NewAdmin } from '@ops/contracts';
import { isDuplicate } from '../../common/database/is-duplicate.js';
import { PasswordHasher } from '../../common/passwords/password-hasher.js';
import { AdminRepository } from './admin.repository.js';

@Injectable()
export class CreateAdminService {
  constructor(
    private readonly admins: AdminRepository,
    private readonly passwords: PasswordHasher,
  ) {}

  async create({ name, email, password }: NewAdmin): Promise<void> {
    const passwordHash = await this.passwords.hash(password);
    try {
      await this.admins.create(name, email, passwordHash);
    } catch (err) {
      if (!isDuplicate(err)) throw err;
      throw new ConflictException('This email already has an account.');
    }
  }
}
