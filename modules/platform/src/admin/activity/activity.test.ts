import { randomUUID } from 'node:crypto';
import { type ActivityEntry, activityPageSchema } from '@ops/contracts';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { PASSWORD, TestServer } from '../../testing/test-server.js';

const server = new TestServer();
let go: ReturnType<TestServer['browser']>;
beforeAll(async () => {
  await server.start();
  const { email } = await server.newAdmin();
  go = server.browser();
  await go('POST', '/login', { email, password: PASSWORD });
});
afterAll(() => server.stop());

const find = async (filter: Record<string, string>) => {
  const { status, body } = await go(
    'GET',
    `/activity?${new URLSearchParams(filter)}`,
  );
  expect(status).toBe(200);
  return activityPageSchema.parse(body);
};
const actions = (entries: ActivityEntry[]) => entries.map((e) => e.action);

test('the log needs a login', async () => {
  expect((await server.browser()('GET', '/activity')).status).toBe(401);
});

test('a change shows up with who, what and where', async () => {
  const slug = `test-${randomUUID().slice(0, 8)}`;
  await go('POST', '/tenants', {
    name: 'Acme',
    slug,
    timezone: 'Asia/Kolkata',
    modules: [],
  });
  const { id } = (await go('GET', `/tenants/${slug}`)).body;
  await go('PUT', `/tenants/${id}/modules/crm`, { on: true });
  await go('POST', `/tenants/${id}/suspend`, { reason: 'Invoices unpaid' });

  const { entries, next } = await find({ tenantId: id });
  expect(next).toBeNull();
  expect(actions(entries)).toEqual([
    'tenant.suspended',
    'module.turned_on',
    'tenant.created',
  ]);
  expect(entries[0]).toMatchObject({
    details: { reason: 'Invoices unpaid' },
    adminName: 'Test Admin',
    ip: expect.stringMatching(/^10\./),
    tenant: { name: 'Acme', slug },
  });
  expect(entries[1]!.details.module).toBe('crm');

  const modules = await find({ tenantId: id, type: 'module' });
  expect(actions(modules.entries)).toEqual(['module.turned_on']);
  const unpaid = await find({ tenantId: id, search: ' UNPAID ' });
  expect(actions(unpaid.entries)).toEqual(['tenant.suspended']);
});

test('a failed login has no admin, only the email that was tried', async () => {
  const email = `${randomUUID()}@ops.example`;
  await server.browser()('POST', '/login', { email, password: 'wrong' });
  const { entries } = await find({ search: email });
  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatchObject({
    action: 'login.failed',
    details: { email },
    adminName: null,
  });
});

test('pages follow each other without gaps or repeats', async () => {
  // Another admin, because this also ends their sessions.
  const { id: adminId } = await server.newAdmin();
  for (let i = 0; i < 30; i++) {
    await server.call('platform', 'admin_logout_others', [
      adminId,
      randomUUID(),
      null,
    ]);
  }
  const filter = { adminId, search: 'others_ended' };
  const first = await find(filter);
  expect(first.entries).toHaveLength(25);
  expect(first.next).toBe(first.entries.at(-1)!.id);
  expect((await find({ ...filter, limit: '8' })).entries).toHaveLength(8);
  const second = await find({ ...filter, before: first.next! });
  expect(second.entries).toHaveLength(5);
  expect(second.next).toBeNull();
  const ids = [...first.entries, ...second.entries].map((e) => e.id);
  expect(new Set(ids).size).toBe(30);
});

test('bad filters are refused', async () => {
  for (const query of ['type=nope', 'adminId=1', 'before=x', 'limit=51']) {
    expect((await go('GET', `/activity?${query}`)).status, query).toBe(400);
  }
});
