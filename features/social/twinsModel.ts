import { CATEGORIES, type Category } from '../../lib/categories';
import { tasteMatch, type TasteMatch } from '../../lib/tasteMatch';

/** Pure taste-twin logic (no network, no React) so it can be unit tested. */

/** A place you both ranked: one twist in the braid. */
export interface SharedPlace { placeId: string; name: string }
export interface Twin { category: Category; userId: string; username: string; match: TasteMatch; shared: SharedPlace[] }
export interface TwinsResult { twins: Twin[]; myCounts: Record<string, number> }

export interface RankingRow {
  user_id: string;
  place_id: string;
  category: Category;
  position: number;
  user: { username: string } | { username: string }[] | null;
  /** Joined place name, when selected (used to label the braid's twists). */
  place?: { name: string } | { name: string }[] | null;
}

const first = <T,>(v: T | T[] | null | undefined): T | undefined => (Array.isArray(v) ? v[0] : v ?? undefined);

/** Places both lists hold, in your rank order. */
export function sharedPlaces(mine: ReadonlyMap<string, number>, theirs: ReadonlyMap<string, number>, names: ReadonlyMap<string, string>): SharedPlace[] {
  return [...mine.entries()]
    .filter(([id]) => theirs.has(id))
    .sort((a, b) => a[1] - b[1])
    .map(([placeId]) => ({ placeId, name: names.get(placeId) ?? '' }));
}

/** Best visible taste match per category for `me`. */
export function computeTwins(rows: readonly RankingRow[], me: string): TwinsResult {
  const lists = new Map<string, Map<string, number>>();
  const names = new Map<string, string>();
  const placeNames = new Map<string, string>();
  for (const r of rows) {
    const placeName = first(r.place)?.name;
    if (placeName) placeNames.set(r.place_id, placeName);
    const key = `${r.user_id}|${r.category}`;
    const m = lists.get(key) ?? new Map<string, number>();
    m.set(r.place_id, r.position);
    lists.set(key, m);
    names.set(r.user_id, first(r.user)?.username ?? '');
  }
  const twins: Twin[] = [];
  const myCounts: Record<string, number> = {};
  for (const c of CATEGORIES) {
    const mine = lists.get(`${me}|${c}`);
    myCounts[c] = mine?.size ?? 0;
    if (!mine) continue;
    let best: Twin | null = null;
    for (const [key, theirs] of lists) {
      const [uid, cat] = key.split('|');
      if (uid === me || cat !== c) continue;
      const m = tasteMatch(mine, theirs);
      if (m.label === 'too_early' || m.similarity <= 0) continue;
      if (!best || m.similarity > best.match.similarity) {
        best = { category: c, userId: uid, username: names.get(uid) ?? '', match: m, shared: sharedPlaces(mine, theirs, placeNames) };
      }
    }
    if (best) twins.push(best);
  }
  return { twins, myCounts };
}

/** The single closest twin across every category, or null. */
export function closestTwin(twins: readonly Twin[]): Twin | null {
  return twins.reduce<Twin | null>((best, t) => (!best || t.match.similarity > best.match.similarity ? t : best), null);
}

/** Agreement on shared places as a 0–100 percentage (rho; disagreement reads as 0). */
export function matchPercent(match: TasteMatch): number {
  return Math.max(0, Math.min(100, Math.round(match.rho * 100)));
}

export const MATCH_LABEL = {
  strong: 'Strong match',
  promising: 'Promising, needs more shared places',
  different: 'Opposite taste',
  too_early: '',
} as const;

// ─── The braid as one object (research §3 #17) ──────────────────────────
export const BRAID_MAX_TWISTS = 12;
const BRAID_TWIST_W = 26;
const BRAID_MIN_W = 120;
const BRAID_MAX_W = 320;

export interface BraidGeometry {
  /** One twist per shared place, capped so the braid stays legible. */
  twists: number;
  /** Places beyond the cap (shown as "+N"). */
  hidden: number;
  width: number;
  /** Strands thicken a little as the overlap grows. */
  strand: number;
}

/** Size of the braid for `overlap` shared places: more overlap, longer and thicker. */
export function braidGeometry(overlap: number, maxWidth = BRAID_MAX_W): BraidGeometry {
  const n = Math.max(0, Math.floor(Number.isFinite(overlap) ? overlap : 0));
  const twists = Math.min(n, BRAID_MAX_TWISTS);
  const width = Math.min(maxWidth, Math.max(BRAID_MIN_W, twists * BRAID_TWIST_W));
  const strand = 2 + Math.min(2, twists / 4);
  return { twists, hidden: n - twists, width, strand: Math.round(strand * 4) / 4 };
}
