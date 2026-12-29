import { Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { getEnv, mysqlConnection } from '@ops/config';
import type { ModuleName } from '@ops/contracts';
import { createPool, type RowDataPacket } from 'mysql2/promise';
import { schemaName } from './schema-name.js';

export type SqlParam = string | number | boolean | Date | Buffer | null;

/** The only way to reach MySQL: calling a module's stored procedures. */
@Injectable()
export class Database implements OnApplicationShutdown {
  private readonly pool = createPool({
    ...mysqlConnection(),
    user: getEnv().MYSQL_APP_USER,
    password: getEnv().MYSQL_APP_PASSWORD,
    connectionLimit: 10,
    timezone: 'Z',
  });

  /** Returns the rows of the procedure's first result set. */
  async call(
    module: ModuleName,
    procedure: string,
    params: SqlParam[] = [],
  ): Promise<RowDataPacket[]> {
    const marks = params.map(() => '?').join(', ');
    const [result] = await this.pool.query<RowDataPacket[][]>(
      `CALL ??.??(${marks})`,
      [schemaName(module), procedure, ...params],
    );
    // A procedure with no SELECT returns only a header, not an array of sets.
    return Array.isArray(result) ? (result[0] ?? []) : [];
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
