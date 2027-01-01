import { Injectable } from '@nestjs/common';
import { DatabaseLogin } from './database-login.js';

/** For admin code only: it can run `platform.admin_*` and nothing else. */
@Injectable()
export class AdminDatabase extends DatabaseLogin {
  constructor() {
    super('admin');
  }
}
