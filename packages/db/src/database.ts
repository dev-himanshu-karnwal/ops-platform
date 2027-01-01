import { Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { databaseConnection, type DatabaseRole } from '@ops/config';
import type { ModuleName } from '@ops/contracts';
import { escapeIdentifier, Pool, type QueryResultRow } from 'pg';

export type SqlParam = string | number | boolean | Date | Buffer | null;

function callSql(module: ModuleName, fn: string, params: SqlParam[]): string {
  const marks = params.map((_, i) => `$${i + 1}`).join(', ');
  return `SELECT * FROM ${escapeIdentifier(module)}.${escapeIdentifier(fn)}(${marks})`;
}

/** The only way to reach Postgres: calling a module's database functions. */
abstract class DatabaseLogin implements OnApplicationShutdown {
  private readonly pool: Pool;

  constructor(role: DatabaseRole) {
    this.pool = new Pool({ ...databaseConnection(role), max: 10 });
    // Without a listener, a dropped idle connection would crash the process.
    this.pool.on('error', (err) => console.error('Idle database client', err));
  }

  /** Throws if Postgres can't be reached. */
  async check(): Promise<void> {
    await this.pool.query('SELECT 1');
  }

  /** For data that belongs to no tenant. Tenant tables look empty from here. */
  async call(
    module: ModuleName,
    fn: string,
    params: SqlParam[] = [],
  ): Promise<QueryResultRow[]> {
    const { rows } = await this.pool.query(callSql(module, fn, params), params);
    return rows;
  }

  /** Row-level security limits the call to this tenant's rows. */
  async callAsTenant(
    tenantId: string,
    module: ModuleName,
    fn: string,
    params: SqlParam[] = [],
  ): Promise<QueryResultRow[]> {
    const client = await this.pool.connect();
    let failure: Error | undefined;
    try {
      await client.query('BEGIN');
      // `true` limits it to this transaction, so it can't leak through the pool.
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [
        tenantId,
      ]);
      const { rows } = await client.query(callSql(module, fn, params), params);
      await client.query('COMMIT');
      return rows;
    } catch (err) {
      // If even the rollback fails, the connection is broken: discard it.
      await client.query('ROLLBACK').catch((e: Error) => (failure = e));
      throw err;
    } finally {
      client.release(failure);
    }
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}

@Injectable()
export class Database extends DatabaseLogin {
  constructor() {
    super('app');
  }
}

/** For super admin code only: it can run `platform.admin_*` and nothing else. */
@Injectable()
export class AdminDatabase extends DatabaseLogin {
  constructor() {
    super('admin');
  }
}
