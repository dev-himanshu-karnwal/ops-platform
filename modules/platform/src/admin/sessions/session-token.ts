import { createHash, randomBytes } from 'node:crypto';

export const createToken = () => randomBytes(32).toString('base64url');

/** Only the hash is stored, so a leaked database can't be used to log in. */
export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest();
