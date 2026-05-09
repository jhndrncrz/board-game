import { describe, it, expect } from 'vitest';
import { getDistance, getNeighbors, axialToKey, keyToAxial } from '../hex';

describe('Hex Math Utilities', () => {
  it('calculates distance correctly', () => {
    const a = { q: 0, r: 0 };
    const b = { q: 2, r: -2 };
    expect(getDistance(a, b)).toBe(2);
    
    const c = { q: 1, r: 1 };
    expect(getDistance(a, c)).toBe(2);
  });

  it('finds 6 neighbors', () => {
    const center = { q: 0, r: 0 };
    const neighbors = getNeighbors(center);
    expect(neighbors.length).toBe(6);
    expect(neighbors).toContainEqual({ q: 1, r: 0 });
    expect(neighbors).toContainEqual({ q: -1, r: 1 });
  });

  it('converts keys symmetrically', () => {
    const q = 5, r = -3;
    const key = axialToKey(q, r);
    expect(key).toBe('5,-3');
    const hex = keyToAxial(key);
    expect(hex.q).toBe(5);
    expect(hex.r).toBe(-3);
  });
});
