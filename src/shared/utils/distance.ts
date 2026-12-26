import type { Position } from '../types';

export function isWithinRadius2d(a: Position, b: Position, radius: number): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) <= radius;
}
