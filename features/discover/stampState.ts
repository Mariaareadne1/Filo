import type { PinStatus } from '../../lib/api/pins';

/**
 * The pure rules behind Discover's tear-off stamps
 * (docs/research-intentional-design.md §3, items 13 and 14).
 *
 *   whole      not on your map: the stamp can be torn off to save it
 *   torn       Want to go: the top is gone, a stub is left behind
 *   cancelled  Been: the stub carries a red postmark with the visit date
 */
export type StampState =
  | { kind: 'whole' }
  | { kind: 'torn' }
  | { kind: 'cancelled'; visitedOn: string | null };

/** The bits of your pin a stamp needs. */
export interface StampMark {
  status: PinStatus;
  visitedAt: string | null;
}

/**
 * Where a stamp stands. `tornLocally` covers the moment between the tear
 * and the save landing in your pins, so the stub never flips back.
 */
export function stampStateOf(mark: StampMark | null | undefined, tornLocally = false): StampState {
  if (mark?.status === 'visited') return { kind: 'cancelled', visitedOn: mark.visitedAt };
  if (mark?.status === 'want_to_go' || tornLocally) return { kind: 'torn' };
  return { kind: 'whole' };
}

/**
 * A pin has no visited_at column. A pin saved as Been dates from its
 * creation; one moved from Want to go to Been was last touched then, so
 * updated_at is the closest record of the visit.
 */
export function visitDateOf(pin: { status: PinStatus; created_at: string; updated_at: string | null }): string | null {
  if (pin.status !== 'visited') return null;
  return pin.updated_at ?? pin.created_at ?? null;
}

// ─── The tear ─────────────────────────────────────────────────────────

/** Tuning for the tear, as fractions of the stamp's width where relative. */
export const TEAR = {
  /** Drag past this share of the width and release: it tears. */
  commitAt: 0.38,
  /** A quick flick tears sooner, but never from a nudge. */
  flickVelocity: 700,
  flickMinAt: 0.15,
  /** Rotation of the top piece at a full width of drag. */
  maxRotateDeg: 5,
  /** Hold this long before a drag counts as a tear and not a scroll. */
  gripMs: 280,
} as const;

/**
 * Decided only on release (an action that is hard to undo commits on
 * release, never mid-drag). Either direction tears.
 */
export function shouldTear(dx: number, vx: number, width: number): boolean {
  'worklet';
  if (!(width > 0) || !Number.isFinite(dx)) return false;
  const reach = Math.abs(dx) / width;
  if (reach >= TEAR.commitAt) return true;
  const flick = Number.isFinite(vx) && Math.abs(vx) >= TEAR.flickVelocity && Math.sign(vx) === Math.sign(dx);
  return flick && reach >= TEAR.flickMinAt;
}

/** The top piece leans the way it is pulled, a few degrees at most. */
export function tearRotation(dx: number, width: number): number {
  'worklet';
  if (!(width > 0) || !Number.isFinite(dx)) return 0;
  const t = Math.max(-1, Math.min(1, dx / width));
  return t * TEAR.maxRotateDeg;
}

// ─── The postmark ─────────────────────────────────────────────────────

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function parse(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** The two lines set inside the postmark ring: "12 DEC" over "2026". */
export function postmarkDate(iso: string | null | undefined): { dayMonth: string; year: string } | null {
  const d = parse(iso);
  if (!d) return null;
  return { dayMonth: `${d.getDate()} ${MONTHS[d.getMonth()]}`, year: String(d.getFullYear()) };
}

/** The same date for VoiceOver: "12 December 2026". */
export function spokenDate(iso: string | null | undefined): string | null {
  const d = parse(iso);
  return d ? `${d.getDate()} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}` : null;
}

/** What a card says about your mark, after the place's own description. */
export function markLabel(mark: (StampMark & { rank: number | null }) | null | undefined, tornLocally = false): string {
  if (!mark) return tornLocally ? '. Want to go' : '';
  if (mark.rank) return `. Your #${mark.rank}`;
  if (mark.status === 'visited') {
    const when = spokenDate(mark.visitedAt);
    return when ? `. Been, ${when}` : '. Been';
  }
  return '. Want to go';
}
