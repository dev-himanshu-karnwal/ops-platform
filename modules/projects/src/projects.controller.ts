import { Controller, Get } from '@nestjs/common';
import { pingSchema, type Ping } from '@ops/contracts';
import { Database } from '@ops/db';

// Dummy endpoint: proves the module can reach its own schema.
@Controller('projects')
export class ProjectsController {
  constructor(private readonly db: Database) {}

  @Get('ping')
  async ping(): Promise<Ping> {
    const [row] = await this.db.call('projects', 'ping');
    return pingSchema.parse(row);
  }
}
