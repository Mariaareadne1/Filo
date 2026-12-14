import type { Category } from '../../lib/categories';

/** Pure Spool logic (research §3 #5): your year's places, grouped by month. */

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
const MONTHS = 12;

export interface SpoolPin {
  id: string;
  name: string;
  category: Category;
  created_at: string;
}

/**
 * Twelve buckets (January first) of the pins saved in `year`, local time,
 * each in the order they were saved. Pins from other years and bad dates
 * are dropped.
 */
export function groupByMonth<T extends SpoolPin>(pins: readonly T[], year: number): T[][] {
  const months: T[][] = Array.from({ length: MONTHS }, () => []);
  const dated = pins
    .map((p) => ({ p, t: new Date(p.created_at) }))
    .filter(({ t }) => Number.isFinite(t.getTime()) && t.getFullYear() === year)
    .sort((a, b) => a.t.getTime() - b.t.getTime());
  for (const { p, t } of dated) months[t.getMonth()] = [...months[t.getMonth()], p];
  return months;
}

/**
 * Scrubber stops: 0 is the full spool, 1–12 unwind one month each, and the
 * last stop is the top-five card.
 */
export const SPOOL_STOPS = MONTHS + 2;
export const TOP_FIVE_STOP = MONTHS + 1;

/** Clamp and round a raw scrub position to a stop. */
export function stopAt(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(SPOOL_STOPS - 1, Math.round(raw)));
}

/** The month shown at a stop (0–11), or null on the full spool and the top-five card. */
export function monthAtStop(stop: number): number | null {
  return stop >= 1 && stop <= MONTHS ? stop - 1 : null;
}

/** How many months are still wound on the spool at a stop. */
export function woundAt(stop: number): number {
  return Math.max(0, MONTHS - Math.min(MONTHS, Math.max(0, stop)));
}
