/** `pnpm admin:create`: asks for the details and creates an admin. */
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { CreateAdminService } from '@ops/module-platform';
import { AdminCreateModule } from './admin-create.module.js';
import { askNewAdmin } from './ask-new-admin.js';

async function createAdmin(): Promise<void> {
  if (!process.stdin.isTTY) {
    throw new Error('Run this in a terminal, so nobody can read the password.');
  }
  const admin = await askNewAdmin();
  const app = await NestFactory.createApplicationContext(AdminCreateModule, {
    logger: ['error'],
    abortOnError: false,
  });
  app.enableShutdownHooks();
  try {
    await app.get(CreateAdminService).create(admin);
  } finally {
    await app.close();
  }
  console.log(`Created ${admin.name}. You can log in now as ${admin.email}.`);
}

try {
  await createAdmin();
} catch (err) {
  // A refused connection has an empty message.
  console.error((err as Error).message || err);
  process.exitCode = 1;
}
