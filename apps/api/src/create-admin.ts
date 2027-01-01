/** `pnpm admin:create`: asks for the details and creates a super admin. */
import 'reflect-metadata';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { newAdminSchema } from '@ops/contracts';
import { AdminDatabase } from '@ops/db';
import { hashPassword } from '@ops/module-platform';

if (!process.stdin.isTTY) {
  console.error('Run this in a terminal, so nobody can read the password.');
  process.exit(1);
}

let hidden = false;
const terminal = createInterface({
  input: process.stdin,
  // Typed characters are printed through here, so this hides the password.
  output: new Writable({
    write(chunk, _encoding, done) {
      if (!hidden) process.stdout.write(chunk);
      done();
    },
  }),
  terminal: true,
});
terminal.on('SIGINT', () => process.exit(130));

async function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  hidden = true;
  const answer = await terminal.question('');
  hidden = false;
  process.stdout.write('\n');
  return answer;
}

const input = {
  name: await terminal.question('Name: '),
  email: await terminal.question('Email: '),
  password: await askHidden('Password (at least 12 characters): '),
};
const repeated = await askHidden('Password again: ');
terminal.close();

const parsed = newAdminSchema.safeParse(input);
const problem = !parsed.success
  ? parsed.error.issues[0]!.message
  : repeated !== input.password && 'The passwords are different.';
if (!parsed.success || problem) {
  console.error(problem);
  process.exit(1);
}

const db = new AdminDatabase();
try {
  const { name, email, password } = parsed.data;
  await db.call('platform', 'admin_create', [
    name,
    email,
    await hashPassword(password),
  ]);
  console.log(`Created ${name}. You can log in now as ${email}.`);
} catch (err) {
  const taken = (err as { code?: string }).code === '23505';
  console.error(taken ? 'This email already has an account.' : err);
  process.exitCode = 1;
} finally {
  await db.onApplicationShutdown();
}
