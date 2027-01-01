import { afterAll, beforeAll, expect, test } from 'vitest';
import { PASSWORD, TestServer } from '../../testing/test-server.js';

const server = new TestServer();
beforeAll(() => server.start());
afterAll(() => server.stop());

test('log out the other devices', async () => {
  const { email } = await server.newAdmin();
  const [laptop, phone] = [server.browser(), server.browser()];
  await laptop('POST', '/login', { email, password: PASSWORD });
  await phone('POST', '/login', { email, password: PASSWORD });
  expect((await laptop('DELETE', '/me/sessions')).status).toBe(204);
  expect((await phone('GET', '/me')).status).toBe(401);
  expect((await laptop('GET', '/me/sessions')).body).toHaveLength(1);
});
