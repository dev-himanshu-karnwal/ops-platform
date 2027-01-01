import { databaseConnection } from '@ops/config';
import { Client, type QueryResultRow } from 'pg';

/** Stands in for `AdminDatabase`. Nothing it does stays in the database. */
export class RolledBackDatabase {
  private readonly client = new Client(databaseConnection('admin'));

  async start(): Promise<void> {
    await this.client.connect();
    await this.client.query('BEGIN');
  }

  async call(
    module: string,
    fn: string,
    params: unknown[] = [],
  ): Promise<QueryResultRow[]> {
    const marks = params.map((_, i) => `$${i + 1}`).join(', ');
    const sql = `SELECT * FROM ${module}.${fn}(${marks})`;
    // Without this, one refused call would block every later one.
    await this.client.query('SAVEPOINT before_call');
    try {
      return (await this.client.query(sql, params)).rows;
    } catch (err) {
      await this.client.query('ROLLBACK TO SAVEPOINT before_call');
      throw err;
    }
  }

  async stop(): Promise<void> {
    await this.client.query('ROLLBACK');
    await this.client.end();
  }
}
