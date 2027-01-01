import { createHash, randomUUID } from 'node:crypto';
import { databaseConnection } from '@ops/config';
import { Client } from 'pg';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  test,
} from 'vitest';

// Needs `pnpm infra:up` and `pnpm db:migrate`.
// Every test is rolled back, so nothing stays in the database.
const db = new Client(databaseConnection('admin'));
beforeAll(() => db.connect());
afterAll(() => db.end());
beforeEach(() => db.query('BEGIN'));
afterEach(() => db.query('ROLLBACK'));

async function call(fn: string, ...params: unknown[]) {
  const marks = params.map((_, i) => `$${i + 1}`).join(', ');
  const { rows } = await db.query(
    `SELECT * FROM platform.${fn}(${marks})`,
    params,
  );
  return rows;
}
const value = async (fn: string, ...params: unknown[]) =>
  (await call(fn, ...params))[0]?.[fn];

/** The error a call ends with. The transaction stays usable. */
async function failure(fn: string, ...params: unknown[]) {
  await db.query('SAVEPOINT attempt');
  const error = await call(fn, ...params).then(
    () => undefined,
    (err: { code: string }) => err.code,
  );
  await db.query('ROLLBACK TO attempt');
  return error;
}

const unique = () => randomUUID().slice(0, 8);
const newAdmin = (email = `${unique()}@ops.example`): Promise<string> =>
  value('admin_create', 'Test Admin', email, 'hash');
const newTenant = (admin: string, slug = `test-${unique()}`) =>
  value(
    'admin_create_tenant',
    admin,
    'Acme',
    slug,
    'Asia/Kolkata',
    ['hrms'],
    null,
  );
const tenant = async (slug: string) =>
  (await call('admin_get_tenant', slug))[0];
const activity = (tenant: string) =>
  call('admin_list_activity', tenant, null, null, null, null, 50);
const token = () => createHash('sha256').update(randomUUID()).digest();

test('the admin role cannot read tables directly', async () => {
  await expect(db.query('SELECT * FROM platform.admins')).rejects.toThrow(
    'permission denied for table',
  );
});

test('every tenant change is logged, and repeating it logs nothing', async () => {
  const admin = await newAdmin();
  const slug = `test-${unique()}`;
  const id = await newTenant(admin, slug);
  for (let i = 0; i < 2; i++) {
    await call(
      'admin_update_tenant',
      admin,
      id,
      ' Acme Ltd ',
      'Asia/Dubai',
      null,
    );
    await call('admin_set_tenant_module', admin, id, 'crm', true, null);
    await call('admin_set_tenant_module', admin, id, 'hrms', false, null);
    await call('admin_suspend_tenant', admin, id, 'Invoices unpaid', null);
  }
  expect(await tenant(slug)).toMatchObject({
    name: 'Acme Ltd',
    timezone: 'Asia/Dubai',
    modules: ['crm'],
    suspended_reason: 'Invoices unpaid',
  });
  expect(await value('admin_reactivate_tenant', admin, id, null)).toBe(true);
  expect(await value('admin_reactivate_tenant', admin, id, null)).toBe(false);

  const log = await activity(id);
  expect(log.map((e) => e.action)).toEqual([
    'tenant.reactivated',
    'tenant.suspended',
    'module.turned_off',
    'module.turned_on',
    'tenant.updated',
    'tenant.created',
  ]);
  expect(log[1]!.details).toEqual({ reason: 'Invoices unpaid' });
  expect(log[4]!.details.before.name).toBe('Acme');
});

test('bad tenant details are refused', async () => {
  const admin = await newAdmin();
  const slug = `test-${unique()}`;
  await newTenant(admin, slug);
  const create = (s: string, modules: string[]) =>
    failure(
      'admin_create_tenant',
      admin,
      'Acme',
      s,
      'Asia/Kolkata',
      modules,
      null,
    );
  expect(await create(slug, [])).toBe('23505');
  expect(await create('Bad Slug', [])).toBe('23514');
  expect(await create(`test-${unique()}`, ['payroll'])).toBe('23514');
});

test('a change whose log entry fails is undone', async () => {
  const slug = `test-${unique()}`;
  const id = await newTenant(await newAdmin(), slug);
  const code = await failure(
    'admin_suspend_tenant',
    randomUUID(),
    id,
    'No such admin',
    null,
  );
  expect(code).toBe('23503');
  expect((await tenant(slug))!.suspended_at).toBeNull();
});

test('a session works until logout or until the account is disabled', async () => {
  const [me, other] = [await newAdmin(), await newAdmin()];
  const [mine, theirs] = [token(), token()];
  expect(await value('admin_login', me, mine, '127.0.0.1', 'test')).toBe(true);
  expect(await value('admin_login', other, theirs, null, null)).toBe(true);
  expect((await call('admin_use_session', theirs))[0].admin_id).toBe(other);

  expect(await value('admin_set_active', me, me, false, null)).toBe(false);
  expect(await value('admin_set_active', me, other, false, null)).toBe(true);
  expect(await call('admin_use_session', theirs)).toEqual([]);
  expect(await value('admin_login', other, token(), null, null)).toBe(false);
  expect(await value('admin_set_active', other, me, false, null)).toBe(false);

  const logouts = async () =>
    (
      await call('admin_list_activity', null, me, 'login', null, null, 100)
    ).filter((e) => e.action === 'login.ended').length;
  await call('admin_logout', mine);
  expect(await call('admin_use_session', mine)).toEqual([]);
  expect(await logouts()).toBe(1);
  // The session has already ended, so there is nothing to log.
  await call('admin_logout', mine);
  expect(await logouts()).toBe(1);
});

test('changing the password logs out the other devices', async () => {
  const me = await newAdmin('Mixed.Case@Ops.Example');
  const [here, there] = [token(), token()];
  await call('admin_login', me, here, null, null);
  await call('admin_login', me, there, null, null);
  const [session] = await call('admin_use_session', here);
  await call('admin_change_password', me, session.session_id, 'new hash', null);

  expect(await call('admin_use_session', there)).toEqual([]);
  expect(await call('admin_list_sessions', me)).toHaveLength(1);
  const [login] = await call('admin_find_login', 'mixed.case@ops.example');
  expect(login).toMatchObject({ id: me, password_hash: 'new hash' });
});

test('the activity log can be filtered and read page by page', async () => {
  const admin = await newAdmin();
  const id = await newTenant(admin);
  await call('admin_login_failed', 'nobody@ops.example', null);
  await call('admin_suspend_tenant', admin, id, 'Unpaid', null);

  const find = (...filters: unknown[]) =>
    call('admin_list_activity', ...filters);
  const [newest] = await find(id, null, null, null, null, 1);
  expect(newest.action).toBe('tenant.suspended');
  const next = await find(id, null, null, null, newest.id, 50);
  expect(next.map((e) => e.action)).toEqual(['tenant.created']);
  expect(await find(id, null, 'login', null, null, 50)).toEqual([]);
  expect(await find(null, null, null, 'NOBODY@ops', null, 50)).toHaveLength(1);
});
