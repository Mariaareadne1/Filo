import type { RankHistoryEntry } from '../../lib/api/threads';

/**
 * Pure model for the thread history strip on a place (§3 #16): how your
 * rank of it moved, as beads on a line that kinks where it moved.
 */

export interface HistoryBead {
  position: number;
  total: number;
  /** "Mar", or "Mar ’25" when the strip spans years; "Now" for the live rank. */
  label: string;
  /** ISO time, or null for the live rank. */
  at: string | null;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MAX_BEADS = 6;

/**
 * Keeps only the moments the rank changed (a place re-ranked into the same
 * slot isn't a kink), then appends your live rank when it has since shifted
 * (e.g. a place above it was removed). Shows the latest MAX_BEADS.
 */
export function buildThreadHistory(
  entries: readonly RankHistoryEntry[],
  current: { position: number; total: number } | null,
): HistoryBead[] {
  const kept: { position: number; total: number; at: string | null }[] = [];
  for (const e of entries) {
    if (kept.length > 0 && kept[kept.length - 1].position === e.position) continue;
    kept.push({ position: e.position, total: e.total, at: e.recordedAt });
  }
  if (current && kept.length > 0 && kept[kept.length - 1].position !== current.position) {
    kept.push({ position: current.position, total: current.total, at: null });
  }
  const shown = kept.slice(-MAX_BEADS);
  const years = new Set(shown.filter((b) => b.at).map((b) => new Date(b.at!).getFullYear()));
  const spansYears = years.size > 1;
  return shown.map((b) => ({ ...b, label: labelFor(b.at, spansYears) }));
}

function labelFor(at: string | null, withYear: boolean): string {
  if (!at) return 'Now';
  const d = new Date(at);
  const month = MONTHS[d.getMonth()];
  return withYear ? `${month} ’${String(d.getFullYear()).slice(-2)}` : month;
}

/** "#4 of 6 in March 2026, then #2 of 7 in May 2026, now #1 of 7." */
export function describeThreadHistory(beads: readonly HistoryBead[]): string {
  const parts = beads.map((b) => {
    const rank = `#${b.position} of ${b.total}`;
    if (!b.at) return `now ${rank}`;
    const d = new Date(b.at);
    return `${rank} in ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
  });
  return `Your rank over time: ${parts.join(', then ')}.`;
}

/**
 * Vertical placement 0..1 for each bead: your best rank at the top, so the
 * line climbs when a place moves up. A flat line when it never moved.
 */
export function beadHeights(beads: readonly Pick<HistoryBead, 'position'>[]): number[] {
  const positions = beads.map((b) => b.position);
  const min = Math.min(...positions);
  const max = Math.max(...positions);
  if (max === min) return beads.map(() => 0.5);
  return positions.map((p) => (p - min) / (max - min));
}
