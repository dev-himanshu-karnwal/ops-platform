import { randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AdminDatabase, DatabaseModule } from '@ops/db';
import { PasswordHasher } from '../common/passwords/password-hasher.js';
import { PlatformModule } from '../platform.module.js';
import { RolledBackDatabase } from './rolled-back-database.js';
import { createBrowser } from './test-browser.js';

export const PASSWORD = 'correct horse battery';

/** The real module on a free port. Needs `pnpm infra:up` and `pnpm db:migrate`. */
export class TestServer {
  private readonly db = new RolledBackDatabase();
  private app!: NestExpressApplication;

  async start(): Promise<void> {
    await this.db.start();
    const module = await Test.createTestingModule({
      imports: [DatabaseModule, PlatformModule],
    })
      .overrideProvider(AdminDatabase)
      .useValue(this.db)
      .compile();
    this.app = module.createNestApplication<NestExpressApplication>();
    this.app.set('trust proxy', 'loopback');
    await this.app.listen(0, '127.0.0.1');
  }

  async stop(): Promise<void> {
    await this.app.close();
    await this.db.stop();
  }

  browser() {
    const { port } = this.app.getHttpServer().address() as AddressInfo;
    return createBrowser(`http://127.0.0.1:${port}/admin`);
  }

  call(module: string, fn: string, params: unknown[]) {
    return this.db.call(module, fn, params);
  }

  /** Its password is `PASSWORD`. */
  async newAdmin(): Promise<{ id: string; email: string }> {
    const email = `${randomUUID()}@ops.example`;
    const passwords = this.app.get(PasswordHasher, { strict: false });
    const [row] = await this.call('platform', 'admin_create', [
      'Test Admin',
      email,
      await passwords.hash(PASSWORD),
    ]);
    return { id: row!.admin_create, email };
  }
}
