import type { Request } from 'express';
import type { CurrentAdmin } from './current-admin.js';

/** `AdminGuard` fills in the admin, and `@Me()` reads it. */
export type AdminRequest = Request & { admin?: CurrentAdmin };
