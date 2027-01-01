import { randomUUID } from 'node:crypto';
import type { Admin } from '@ops/contracts';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { PASSWORD, TestServer } from '../../testing/test-server.js';

const server = new TestServer();
beforeAll(() => server.start());
afterAll(() => server.stop());

async function loggedIn() {
  const admin = await server.newAdmin();
  const go = server.browser();
  await go('POST', '/login', { email: admin.email, password: PASSWORD });
  return { ...admin, go };
}

test('admins need a login, and changes must come from the panel', async () => {
  const { go, id } = await loggedIn();
  const stranger = server.browser();
  expect((await stranger('GET', '/admins')).status).toBe(401);
  for (const action of ['disable', 'enable']) {
    const path = `/admins/${id}/${action}`;
    expect((await stranger('POST', path)).status).toBe(401);
    const elsewhere = await go('POST', path, {}, 'https://evil.example');
    expect(elsewhere.status).toBe(403);
  }
});

test('the list shows who I am, and never a password', async () => {
  const me = await loggedIn();
  const other = await server.newAdmin();
  const { body } = await me.go('GET', '/admins');
  const find = (id: string) => body.find((a: Admin) => a.id === id);
  expect(find(me.id)).toEqual({
    id: me.id,
    name: 'Test Admin',
    email: me.email,
    isActive: true,
    lastLoginAt: expect.any(String),
    isMe: true,
  });
  expect(find(other.id)).toMatchObject({ lastLoginAt: null, isMe: false });
});

test('a disabled admin is logged out and stays out until enabled', async () => {
  const [me, other] = [await loggedIn(), await loggedIn()];
  const set = async (action: string, id = other.id) =>
    (await me.go('POST', `/admins/${id}/${action}`)).status;
  const login = async () =>
    (
      await server.browser()('POST', '/login', {
        email: other.email,
        password: PASSWORD,
      })
    ).status;

  expect(await set('enable')).toBe(409);
  expect(await set('disable')).toBe(204);
  expect(await set('disable')).toBe(409);
  expect((await other.go('GET', '/me')).status).toBe(401);
  expect(await login()).toBe(401);
  expect(await set('enable')).toBe(204);
  expect(await login()).toBe(204);
});

test('nobody can disable themselves', async () => {
  const me = await loggedIn();
  const res = await me.go('POST', `/admins/${me.id}/disable`);
  expect(res.status).toBe(400);
  expect((await me.go('GET', '/me')).status).toBe(200);
  expect((await me.go('POST', `/admins/${randomUUID()}/disable`)).status).toBe(
    409,
  );
});
