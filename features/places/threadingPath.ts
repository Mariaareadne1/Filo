/**
 * The path a saved place's bead takes onto your string (ThreadingBead).
 * Pure and worklet-safe, so it runs on the UI thread and in jest.
 */

export interface Point {
  x: number;
  y: number;
}

function clamp01(v: number): number {
  'worklet';
  return Math.min(1, Math.max(0, v));
}

/**
 * Where the bead is. `rise` (0..1) carries it from `from` up to the left end
 * of a string of `length` centred on `to`; `slide` (0..1) then carries it
 * along the string to the centre.
 */
export function threadingPoint(rise: number, slide: number, from: Point, to: Point, length: number): Point {
  'worklet';
  const r = clamp01(rise);
  const sl = clamp01(slide);
  const startX = to.x - length / 2;
  return { x: from.x + (startX - from.x) * r + (to.x - startX) * sl, y: from.y + (to.y - from.y) * r };
}
