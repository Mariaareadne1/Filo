/**
 * Geometry for the rank string (docs/design-language.md §7): your ranked
 * places hang on a vertical string and the new place's bead slides between
 * them. Pure and worklet-safe so it can run on the UI thread and in jest.
 *
 * A "slot" is an insertion point: slot k sits just above pool item k
 * (slot 0 is the top, slot n is below the last item). Rank = slot + 1.
 */

export interface SearchWindow {
  /** Inclusive lower bound into the pool (see lib/rankInsert). */
  lo: number;
  /** Exclusive upper bound. */
  hi: number;
}

function clamp(v: number, min: number, max: number): number {
  'worklet';
  return Math.min(max, Math.max(min, v));
}

/**
 * Where the new bead should sit on the string.
 * - Resolved (`rank` set): its final slot, rank − 1.
 * - Mid-search: just above the item it's being compared with (the window's
 *   midpoint), so the bead sits beside its rival. "Better" sends it up,
 *   "worse" sends it down past the rival.
 * - Before the search starts (`window` null) the whole pool is the window.
 */
export function beadSlot(poolLength: number, window: SearchWindow | null, rank: number | null): number {
  const n = Math.max(0, Math.floor(poolLength));
  if (rank !== null) return clamp(Math.round(rank) - 1, 0, n);
  const lo = window?.lo ?? 0;
  const hi = window?.hi ?? n;
  return clamp(Math.floor((lo + hi) / 2), 0, n);
}

/**
 * How far (0..1 of the gap) pool item `index` is pushed down to open a gap
 * for the bead at `slot`. Items at or below the slot move fully, items above
 * stay; a fractional slot (mid-spring) opens the gap partway.
 */
export function rowShift(index: number, slot: number): number {
  'worklet';
  return clamp(index - slot + 1, 0, 1);
}

export interface StringMetrics {
  /** Height of one pool row. */
  rowHeight: number;
  /** Height of the gap the bead occupies. */
  gap: number;
  /** Padding above the first row. */
  pad: number;
}

/** Top edge of pool row `index` with the bead at `slot`. */
export function rowTop(index: number, slot: number, m: StringMetrics): number {
  'worklet';
  return m.pad + index * m.rowHeight + rowShift(index, slot) * m.gap;
}

/** Centre of the bead's gap at `slot` (fractional while it slides). */
export function beadCenter(slot: number, m: StringMetrics): number {
  'worklet';
  return m.pad + slot * m.rowHeight + m.gap / 2;
}

/** Full content height of a string holding `poolLength` rows and the bead. */
export function stringHeight(poolLength: number, m: StringMetrics): number {
  return m.pad * 2 + Math.max(0, poolLength) * m.rowHeight + m.gap;
}

// ─── "Too close to call": the two beads twist together ─────────────────

/** How far the pair turns about their shared centre at the height of the twist. */
export const TWIST_TURN_DEG = 40;
/** How much of the distance between them closes at the height of the twist (they overlap). */
export const TWIST_PULL = 0.5;

export interface TwistPose {
  heroDx: number;
  heroDy: number;
  rivalDx: number;
  rivalDy: number;
  /** Rotation applied to both beads, in degrees. */
  rotate: number;
}

/**
 * Offsets for the new bead (centre `heroY`) and its rival (centre `rivalY`)
 * as they twist around their shared midpoint. `p` runs 0 → 1 → 0: at 0 both
 * sit where the layout put them; at 1 they've drawn together and turned.
 */
export function twistPose(p: number, heroY: number, rivalY: number): TwistPose {
  'worklet';
  const t = clamp(p, 0, 1);
  const mid = (heroY + rivalY) / 2;
  const r = ((rivalY - heroY) / 2) * (1 - TWIST_PULL * t);
  const a = (TWIST_TURN_DEG * t * Math.PI) / 180;
  const sin = Math.sin(a);
  const cos = Math.cos(a);
  return {
    heroDx: -r * sin,
    heroDy: mid - r * cos - heroY,
    rivalDx: r * sin,
    rivalDy: mid + r * cos - rivalY,
    rotate: TWIST_TURN_DEG * t,
  };
}
