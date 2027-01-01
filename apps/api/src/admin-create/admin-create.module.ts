import { Module } from '@nestjs/common';
import { DatabaseModule } from '@ops/db';
import { AdminsModule } from '@ops/module-platform';

/** Only what the command needs, so it doesn't start the whole API. */
@Module({ imports: [DatabaseModule, AdminsModule] })
export class AdminCreateModule {}
