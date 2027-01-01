import { expect, test } from 'vitest';
import { healthSchema } from './index.js';

test('health is only valid when everything is up', () => {
  const up = { status: 'ok', database: 'up', redis: 'up' };
  expect(healthSchema.safeParse(up).success).toBe(true);
  expect(healthSchema.safeParse({ ...up, redis: 'down' }).success).toBe(false);
});
