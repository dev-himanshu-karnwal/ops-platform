import { expect, test } from 'vitest';
import { fitWidth, MIN_WIDTH } from './width';

test('fits the longest text', () => {
  expect(fitWidth(['a', 'x'.repeat(20)], 360)).toBe(170);
});
test('stays between the minimum and the maximum', () => {
  expect(fitWidth(['a'], 360)).toBe(MIN_WIDTH);
  expect(fitWidth(['x'.repeat(500)], 360)).toBe(360);
  expect(fitWidth([], 360)).toBe(MIN_WIDTH);
});
test('leaves room for the word NULL', () => {
  expect(fitWidth([null], 360)).toBe(fitWidth(['NULL'], 360));
});
