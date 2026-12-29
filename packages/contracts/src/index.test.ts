import { expect, test } from 'vitest';
import { pingSchema } from './index.js';

test('ping accepts known modules only', () => {
  expect(pingSchema.safeParse({ module: 'hrms', message: 'hi' }).success).toBe(
    true,
  );
  expect(pingSchema.safeParse({ module: 'nope', message: 'hi' }).success).toBe(
    false,
  );
});
