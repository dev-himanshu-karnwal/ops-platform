import { randomUUID } from 'node:crypto';
import {
  type Tenant,
  tenantCountsSchema,
  tenantListSchema,
} from '@ops/contracts';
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
  (await go('GET', `/tenants/${slug}`)).body;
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
    ['GET', '/tenants/acme'],
    ['GET', '/tenant-counts'],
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
    status: 'active',
    suspendedReason: null,
    suspendedBy: null,
    createdBy: 'Test Admin',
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
  expect(await find(slug)).toMatchObject({
    status: 'suspended',
    suspendedReason: 'Invoices unpaid',
    suspendedAt: expect.any(String),
    suspendedBy: 'Test Admin',
  });
  expect(await reactivate()).toBe(204);
  expect(await reactivate()).toBe(409);
  expect(await find(slug)).toMatchObject({
    suspendedReason: null,
    suspendedAt: null,
    suspendedBy: null,
  });
});

test('unknown and invalid IDs', async () => {
  const body = { name: 'Acme', timezone: 'Asia/Dubai' };
  const patch = async (id: string) =>
    (await go('PATCH', `/tenants/${id}`, body)).status;
  expect(await patch(randomUUID())).toBe(404);
  expect(await patch('not-an-id')).toBe(400);
  expect((await go('GET', `/tenants/no-${randomUUID()}`)).status).toBe(404);
});

test('a slug can only be used once', async () => {
  const { slug } = await newTenant();
  const again = await go('POST', '/tenants', { ...details(), slug });
  expect(again.status).toBe(409);
  expect(again.body.message).toBe('This slug is already taken.');
});

test('the list comes in pages, filtered and sorted', async () => {
  const key = randomUUID().slice(0, 8);
  const add = (i: number, modules: string[]) =>
    go('POST', '/tenants', {
      ...details(),
      name: `Tenant ${String(99 - i)}`,
      slug: `${key}-${i}`,
      modules,
    });
  for (let i = 0; i < 27; i++) await add(i, i < 2 ? ['cms'] : []);
  const suspended = await find(`${key}-0`);
  await go('POST', `/tenants/${suspended.id}/suspend`, {
    reason: 'Invoices unpaid',
  });
  const list = async (filter: string) => {
    const res = await go('GET', `/tenants?search=${key}&${filter}`);
    expect(res.status).toBe(200);
    const { tenants, total } = tenantListSchema.parse(res.body);
    return { slugs: tenants.map((t) => t.slug.slice(9)), total };
  };

  const first = await list('sort=name');
  expect(first.total).toBe(27);
  expect(first.slugs).toHaveLength(25);
  expect(first.slugs[0]).toBe('26');
  expect(await list('sort=name&page=2')).toEqual({
    slugs: ['1', '0'],
    total: 27,
  });
  expect(await list('module=cms&sort=name')).toMatchObject({ total: 2 });
  expect(await list('status=suspended')).toEqual({ slugs: ['0'], total: 1 });
  expect(await list('status=active&module=cms')).toEqual({
    slugs: ['1'],
    total: 1,
  });
  for (const bad of ['status=x', 'module=x', 'sort=x', 'page=0', 'page=x']) {
    expect((await go('GET', `/tenants?${bad}`)).status, bad).toBe(400);
  }
});

test('the counts follow every change', async () => {
  const counts = async () =>
    tenantCountsSchema.parse((await go('GET', '/tenant-counts')).body);
  const before = await counts();
  const { id } = await newTenant();
  const added = await counts();
  expect(added.active).toBe(before.active + 1);
  expect(added.byModule.hrms).toBe((before.byModule.hrms ?? 0) + 1);
  await go('POST', `/tenants/${id}/suspend`, { reason: 'Invoices unpaid' });
  expect(await counts()).toMatchObject({
    active: before.active,
    suspended: before.suspended + 1,
  });
});
