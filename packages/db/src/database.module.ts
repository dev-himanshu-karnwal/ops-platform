import { Global, Module } from '@nestjs/common';
import { AdminDatabase } from './admin-database.js';
import { Database } from './database.js';

@Global()
@Module({
  providers: [Database, AdminDatabase],
  exports: [Database, AdminDatabase],
})
export class DatabaseModule {}
