import { Injectable } from '@nestjs/common';
import { DatabaseLogin } from './database-login.js';

@Injectable()
export class Database extends DatabaseLogin {
  constructor() {
    super('app');
  }
}
