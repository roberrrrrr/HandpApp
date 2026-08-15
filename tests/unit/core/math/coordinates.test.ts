import { describe, it, expect } from 'vitest';
import {
  polarToCartesian,
  degreesToRadians,
  radiansToDegrees,
  lerp,
  clamp,
} from '@/core/math/coordinates';

describe('core/math/coordinates', () => {
  describe('polarToCartesian', () => {
    it('returns the top point (12 o\'clock) for 0 degrees', () => {
      const p = polarToCartesian(0, 0, 10, 0);
      expect(p.x).toBeCloseTo(0, 5);
      expect(p.y).toBeCloseTo(-10, 5);
    });

    it('returns the right point (3 o\'clock) for 90 degrees', () => {
      const p = polarToCartesian(0, 0, 10, 90);
      expect(p.x).toBeCloseTo(10, 5);
      expect(p.y).toBeCloseTo(0, 5);
    });

    it('returns the bottom point (6 o\'clock) for 180 degrees', () => {
      const p = polarToCartesian(0, 0, 10, 180);
      expect(p.x).toBeCloseTo(0, 5);
      expect(p.y).toBeCloseTo(10, 5);
    });

    it('returns the left point (9 o\'clock) for 270 degrees', () => {
      const p = polarToCartesian(0, 0, 10, 270);
      expect(p.x).toBeCloseTo(-10, 5);
      expect(p.y).toBeCloseTo(0, 5);
    });

    it('offsets the result by the given center', () => {
      const p = polarToCartesian(100, 200, 5, 90);
      expect(p.x).toBeCloseTo(105, 5);
      expect(p.y).toBeCloseTo(200, 5);
    });
  });

  describe('degreesToRadians', () => {
    it('converts 180 degrees to pi', () => {
      expect(degreesToRadians(180)).toBeCloseTo(Math.PI, 5);
    });
  });

  describe('radiansToDegrees', () => {
    it('round-trips degrees -> radians -> degrees', () => {
      expect(radiansToDegrees(degreesToRadians(135))).toBeCloseTo(135, 5);
    });
  });

  describe('lerp', () => {
    it('interpolates between two values', () => {
      expect(lerp(0, 10, 0)).toBe(0);
      expect(lerp(0, 10, 0.5)).toBe(5);
      expect(lerp(0, 10, 1)).toBe(10);
    });
  });

  describe('clamp', () => {
    it('clamps a value inside, below, and above the range', () => {
      expect(clamp(5, 0, 10)).toBe(5);
      expect(clamp(-3, 0, 10)).toBe(0);
      expect(clamp(42, 0, 10)).toBe(10);
    });
  });
});
