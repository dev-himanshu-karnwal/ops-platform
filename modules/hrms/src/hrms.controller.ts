import { Controller, Get } from '@nestjs/common';
import { pingSchema, type Ping } from '@ops/contracts';
import { Database } from '@ops/db';

// Dummy endpoint: proves the module can reach its own schema.
@Controller('hrms')
export class HrmsController {
  constructor(private readonly db: Database) {}

  @Get('ping')
  async ping(): Promise<Ping> {
    const [row] = await this.db.call('hrms', 'ping');
    return pingSchema.parse(row);
  }
}
