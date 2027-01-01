/** Services depend on this, not on a hashing library. */
export abstract class PasswordHasher {
  abstract hash(password: string): Promise<string>;

  /** Takes as long without a hash, so timing doesn't show which emails exist. */
  abstract matches(
    hash: string | undefined,
    password: string,
  ): Promise<boolean>;
}
