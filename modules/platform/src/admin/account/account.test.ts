import { afterAll, beforeAll, expect, test } from 'vitest';
import { PASSWORD, TestServer } from '../../testing/test-server.js';

const server = new TestServer();
beforeAll(() => server.start());
afterAll(() => server.stop());

test('changing the password logs out the other devices', async () => {
  const { email } = await server.newAdmin();
  const [laptop, phone] = [server.browser(), server.browser()];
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
