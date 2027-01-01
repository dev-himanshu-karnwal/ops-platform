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
    return (await this.client.query(sql, params)).rows;
  }

  async stop(): Promise<void> {
    await this.client.query('ROLLBACK');
    await this.client.end();
  }
}
