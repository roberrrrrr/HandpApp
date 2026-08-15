/**
 * Pure mathematical helpers for converting between polar and Cartesian
 * coordinates. This module has ZERO external dependencies and never
 * touches React or the DOM, keeping it independently testable (Constitution
 * Principle III: domain logic isolation).
 */

export interface Point {
  readonly x: number;
  readonly y: number;
}

/**
 * Converts polar coordinates to a Cartesian point.
 *
 * `angleDegrees` follows the visual convention where 0° points to 12 o'clock
 * (top) and angles grow clockwise, which is what an SVG Handpan circle expects.
 */
export const polarToCartesian = (
  centerX: number,
  centerY: number,
  radius: number,
  angleDegrees: number
): Point => {
  // Standard trig origin is 3 o'clock; subtract 90° to align 0° with 12 o'clock.
  const radians = ((angleDegrees - 90) * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(radians),
    y: centerY + radius * Math.sin(radians),
  };
};

export const degreesToRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export const radiansToDegrees = (radians: number): number => (radians * 180) / Math.PI;

/** Linear interpolation between `from` and `to`, where `t` is in [0, 1]. */
export const lerp = (from: number, to: number, t: number): number => from + (to - from) * t;

/** Clamps `value` to the inclusive range [`min`, `max`]. */
export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);
