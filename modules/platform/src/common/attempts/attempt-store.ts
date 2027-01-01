/** Where tries are counted. Services depend on this, not on Redis. */
export abstract class AttemptStore {
  /** Returns the number of tries so far. They are forgotten after `seconds`. */
  abstract add(key: string, seconds: number): Promise<number>;
  abstract clear(key: string): Promise<void>;
}
