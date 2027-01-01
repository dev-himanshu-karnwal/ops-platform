import { afterAll, beforeAll, expect, test } from 'vitest';
import { PASSWORD, TestServer } from '../../testing/test-server.js';

const server = new TestServer();
beforeAll(() => server.start());
afterAll(() => server.stop());

test('log in, see who I am, and log out', async () => {
  const { email } = await server.newAdmin();
  const go = server.browser();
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
  const [account, other] = [await server.newAdmin(), await server.newAdmin()];
  await server.call('platform', 'admin_set_active', [
    other.id,
    account.id,
    false,
    null,
  ]);
  const go = server.browser();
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
  const { email } = await server.newAdmin();
  const go = server.browser();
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
    (await server.browser()('POST', '/login', { email, password: PASSWORD }))
      .status,
  ).toBe(204);
});

test('another website cannot send changes', async () => {
  const { email } = await server.newAdmin();
  const go = server.browser();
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
