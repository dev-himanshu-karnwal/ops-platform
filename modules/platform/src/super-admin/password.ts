import { hash, verify } from '@node-rs/argon2';

// The library's defaults: Argon2id, 19 MiB, 2 passes (OWASP's minimum).
export const hashPassword = (password: string) => hash(password);

const unknown = hashPassword('no account has this password');

/** Takes as long without a hash, so timing doesn't show which emails exist. */
export async function checkPassword(
  stored: string | undefined,
  password: string,
): Promise<boolean> {
  const matches = await verify(stored ?? (await unknown), password);
  return matches && stored !== undefined;
}
