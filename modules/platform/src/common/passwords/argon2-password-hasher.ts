import { hash, verify } from '@node-rs/argon2';
import { Injectable } from '@nestjs/common';
import { PasswordHasher } from './password-hasher.js';

/** The library's defaults: Argon2id, 19 MiB, 2 passes (OWASP's minimum). */
@Injectable()
export class Argon2PasswordHasher extends PasswordHasher {
  private readonly unknown = hash('no account has this password');

  hash(password: string): Promise<string> {
    return hash(password);
  }

  async matches(
    stored: string | undefined,
    password: string,
  ): Promise<boolean> {
    const matches = await verify(stored ?? (await this.unknown), password);
    return matches && stored !== undefined;
  }
}
