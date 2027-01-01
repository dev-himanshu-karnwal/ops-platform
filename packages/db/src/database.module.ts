import { Global, Module } from '@nestjs/common';
import { AdminDatabase, Database } from './database.js';

@Global()
@Module({
  providers: [Database, AdminDatabase],
  exports: [Database, AdminDatabase],
})
export class DatabaseModule {}
