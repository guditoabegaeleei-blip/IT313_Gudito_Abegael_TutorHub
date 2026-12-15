
import { describe, test, expect } from '@jest/globals';
import { distanceM } from '../utils/distance';

describe('distanceM', () => {
  test('returns zero for the same coordinates', () => {
    expect(distanceM(8.485, 124.65, 8.485, 124.65)).toBe(0);
  });

  test('calculates distance between two different locations', () => {
    const distance = distanceM(8.485, 124.65, 8.486, 124.65);

    expect(distance).toBeGreaterThan(100);
    expect(distance).toBeLessThan(120);
  });

  test('returns the same distance when coordinates are reversed', () => {
    const forward = distanceM(8.485, 124.65, 8.486, 124.65);
    const backward = distanceM(8.486, 124.65, 8.485, 124.65);

    expect(forward).toBeCloseTo(backward, 5);
  });
});
