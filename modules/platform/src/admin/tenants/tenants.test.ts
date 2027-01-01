import { randomUUID } from 'node:crypto';
import type { Tenant } from '@ops/contracts';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { PASSWORD, TestServer } from '../../testing/test-server.js';

const server = new TestServer();
let go: ReturnType<TestServer['browser']>;
beforeAll(() => server.start());
beforeEach(async () => {
  const { email } = await server.newAdmin();
  go = server.browser();
  await go('POST', '/login', { email, password: PASSWORD });
});
afterAll(() => server.stop());

const details = () => ({
  name: 'Acme',
  slug: `test-${randomUUID().slice(0, 8)}`,
  timezone: 'Asia/Kolkata',
  modules: ['hrms'],
});
const find = async (slug: string): Promise<Tenant> =>
  (await go('GET', '/tenants')).body.find((c: Tenant) => c.slug === slug);
async function newTenant(): Promise<Tenant> {
  const tenant = details();
  expect((await go('POST', '/tenants', tenant)).status).toBe(204);
  return find(tenant.slug);
}

test('tenants need a login, and changes must come from the panel', async () => {
  const stranger = server.browser();
  const id = randomUUID();
  for (const [method, path] of [
    ['GET', '/tenants'],
    ['POST', '/tenants'],
    ['PATCH', `/tenants/${id}`],
    ['PUT', `/tenants/${id}/modules/crm`],
    ['POST', `/tenants/${id}/suspend`],
    ['POST', `/tenants/${id}/reactivate`],
  ] as const) {
    expect((await stranger(method, path)).status, path).toBe(401);
    if (method === 'GET') continue;
    const elsewhere = await go(method, path, {}, 'https://evil.example');
    expect(elsewhere.status, path).toBe(403);
  }
});

test('create a tenant and change its details', async () => {
  const tenant = await newTenant();
  expect(tenant).toMatchObject({
    name: 'Acme',
    timezone: 'Asia/Kolkata',
    modules: ['hrms'],
    suspendedReason: null,
  });

  const changes = { name: ' Acme Ltd ', timezone: 'Asia/Dubai' };
  const path = `/tenants/${tenant.id}`;
  expect((await go('PATCH', path, changes)).status).toBe(204);
  expect(await find(tenant.slug)).toMatchObject({
    name: 'Acme Ltd',
    timezone: 'Asia/Dubai',
  });
});

test('bad details are refused with a reason', async () => {
  const message = async (change: object) => {
    const body = { ...details(), ...change };
    const res = await go('POST', '/tenants', body);
    expect(res.status).toBe(400);
    return res.body.message;
  };
  expect(await message({ name: ' ' })).toBe('Enter the tenant name.');
  expect(await message({ slug: 'Bad Name' })).toMatch('small letters');
  expect(await message({ slug: 'login' })).toMatch('already taken');
  expect(await message({ timezone: 'Mars/Base' })).toMatch('timezone');
  await message({ modules: ['payroll'] });
  await message({ modules: ['hrms', 'hrms'] });
});

test('turn modules on and off', async () => {
  const { id, slug } = await newTenant();
  const set = async (module: string, on: unknown) =>
    (await go('PUT', `/tenants/${id}/modules/${module}`, { on })).status;
  expect(await set('crm', true)).toBe(204);
  expect(await set('crm', true)).toBe(204);
  expect(await set('hrms', false)).toBe(204);
  expect((await find(slug)).modules).toEqual(['crm']);
  expect(await set('platform', false)).toBe(400);
  expect(await set('crm', 'no')).toBe(400);
});

test('suspend and reactivate', async () => {
  const { id, slug } = await newTenant();
  const suspend = async (reason: string) =>
    (await go('POST', `/tenants/${id}/suspend`, { reason })).status;
  const reactivate = async () =>
    (await go('POST', `/tenants/${id}/reactivate`)).status;

  expect(await suspend('  too few ')).toBe(400);
  expect(await suspend('Invoices unpaid')).toBe(204);
  expect(await suspend('Invoices unpaid')).toBe(409);
  expect((await find(slug)).suspendedReason).toBe('Invoices unpaid');
  expect(await reactivate()).toBe(204);
  expect(await reactivate()).toBe(409);
  expect((await find(slug)).suspendedReason).toBeNull();
});

test('unknown and invalid IDs', async () => {
  const body = { name: 'Acme', timezone: 'Asia/Dubai' };
  const patch = async (id: string) =>
    (await go('PATCH', `/tenants/${id}`, body)).status;
  expect(await patch(randomUUID())).toBe(404);
  expect(await patch('not-an-id')).toBe(400);
});

test('a slug can only be used once', async () => {
  const { slug } = await newTenant();
  const again = await go('POST', '/tenants', { ...details(), slug });
  expect(again.status).toBe(409);
  expect(again.body.message).toBe('This slug is already taken.');
});
