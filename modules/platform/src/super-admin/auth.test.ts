import { randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { databaseConnection, getEnv } from '@ops/config';
import { AdminDatabase, DatabaseModule } from '@ops/db';
import { Client } from 'pg';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { hashPassword, PlatformModule } from '../index.js';

// Needs `pnpm infra:up` and `pnpm db:migrate`. Everything runs in one
// transaction that is rolled back, so nothing stays in the database.
const client = new Client(databaseConnection('admin'));
const call = async (module: string, fn: string, params: unknown[] = []) => {
  const marks = params.map((_, i) => `$${i + 1}`).join(', ');
  return (await client.query(`SELECT * FROM ${module}.${fn}(${marks})`, params))
    .rows;
};

let app: NestExpressApplication;
let url: string;
beforeAll(async () => {
  await client.connect();
  await client.query('BEGIN');
  const module = await Test.createTestingModule({
    imports: [DatabaseModule, PlatformModule],
  })
    .overrideProvider(AdminDatabase)
    .useValue({ call })
    .compile();
  app = module.createNestApplication<NestExpressApplication>();
  app.set('trust proxy', 'loopback');
  app.enableShutdownHooks();
  await app.listen(0, '127.0.0.1');
  const { port } = app.getHttpServer().address() as AddressInfo;
  url = `http://127.0.0.1:${port}/admin`;
});
afterAll(async () => {
  await app.close();
  await client.query('ROLLBACK');
  await client.end();
});

const PASSWORD = 'correct horse battery';
async function newAdmin() {
  const email = `${randomUUID()}@ops.example`;
  const [row] = await call('platform', 'admin_create', [
    'Test Admin',
    email,
    await hashPassword(PASSWORD),
  ]);
  return { id: row.admin_create as string, email };
}

/** A browser at its own address, which keeps its cookie. */
function browser() {
  const ip = `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 256)).join('.')}`;
  let cookie = '';
  return async (
    method: string,
    path: string,
    body?: object,
    origin = getEnv().ADMIN_ORIGIN,
  ) => {
    const res = await fetch(url + path, {
      method,
      headers: {
        origin,
        cookie,
        'content-type': 'application/json',
        'x-forwarded-for': ip,
      },
      body: body && JSON.stringify(body),
    });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0]!;
    const text = await res.text();
    return {
      status: res.status,
      body: text ? JSON.parse(text) : undefined,
      cookie: set,
    };
  };
}

test('log in, see who I am, and log out', async () => {
  const { email } = await newAdmin();
  const go = browser();
  expect((await go('GET', '/me')).status).toBe(401);

  const login = await go('POST', '/login', {
    email: ` ${email.toUpperCase()} `,
    password: PASSWORD,
  });
  expect(login.status).toBe(204);
  expect(login.cookie).toMatch(/Path=\/api\/admin; HttpOnly/);
  expect(login.cookie).toContain('SameSite=Strict');

  // The browser's path rule doesn't apply here, as the test sends it itself.
  expect((await go('GET', '/me')).body).toEqual({ name: 'Test Admin', email });
  expect((await go('POST', '/logout')).status).toBe(204);
  expect((await go('GET', '/me')).status).toBe(401);
});

test('a wrong email, wrong password and disabled account look the same', async () => {
  const [account, other] = [await newAdmin(), await newAdmin()];
  await call('platform', 'admin_set_active', [
    other.id,
    account.id,
    false,
    null,
  ]);
  const go = browser();
  const answers = [
    await go('POST', '/login', { email: account.email, password: PASSWORD }),
    await go('POST', '/login', { email: other.email, password: 'wrong' }),
    await go('POST', '/login', { email: 'no@ops.example', password: 'wrong' }),
  ];
  for (const { status, body } of answers) {
    expect(status).toBe(401);
    expect(body.message).toBe('Wrong email or password.');
  }
});

test('the sixth try is refused, even with the right password', async () => {
  const { email } = await newAdmin();
  const go = browser();
  for (let i = 0; i < 5; i++) {
    expect((await go('POST', '/login', { email, password: 'no' })).status).toBe(
      401,
    );
  }
  expect(
    (await go('POST', '/login', { email, password: PASSWORD })).status,
  ).toBe(429);
  // Someone else can't lock the real owner out.
  expect(
    (await browser()('POST', '/login', { email, password: PASSWORD })).status,
  ).toBe(204);
});

test('another website cannot send changes', async () => {
  const { email } = await newAdmin();
  const go = browser();
  const body = { email, password: PASSWORD };
  expect(
    (await go('POST', '/login', body, 'https://evil.example')).status,
  ).toBe(403);
  await go('POST', '/login', body);
  expect(
    (await go('DELETE', '/me/sessions', undefined, 'https://evil.example'))
      .status,
  ).toBe(403);
});

test('changing the password logs out the other devices', async () => {
  const { email } = await newAdmin();
  const [laptop, phone] = [browser(), browser()];
  await laptop('POST', '/login', { email, password: PASSWORD });
  await phone('POST', '/login', { email, password: PASSWORD });
  const sessions = (await laptop('GET', '/me/sessions')).body;
  expect(sessions).toHaveLength(2);
  expect(sessions.filter((s: { current: boolean }) => s.current)).toHaveLength(
    1,
  );

  const change = (current: string, next: string) =>
    laptop('POST', '/me/password', { current, next });
  expect((await change('wrong', 'a new long password')).status).toBe(400);
  expect((await change(PASSWORD, 'short')).body.message).toMatch(
    '12 characters',
  );
  expect((await change(PASSWORD, PASSWORD)).status).toBe(400);
  expect((await change(PASSWORD, 'a new long password')).status).toBe(204);

  expect((await phone('GET', '/me')).status).toBe(401);
  expect((await laptop('GET', '/me')).status).toBe(200);
  expect(
    (await phone('POST', '/login', { email, password: PASSWORD })).status,
  ).toBe(401);
});

test('log out the other devices', async () => {
  const { email } = await newAdmin();
  const [laptop, phone] = [browser(), browser()];
  await laptop('POST', '/login', { email, password: PASSWORD });
  await phone('POST', '/login', { email, password: PASSWORD });
  expect((await laptop('DELETE', '/me/sessions')).status).toBe(204);
  expect((await phone('GET', '/me')).status).toBe(401);
  expect((await laptop('GET', '/me/sessions')).body).toHaveLength(1);
});
