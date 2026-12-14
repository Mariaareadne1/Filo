import type { DiscoveryResult } from '../../lib/api/discovery';

export interface CardPeople {
  /** Friends behind the place, shown as knots on a KnotStrip. */
  names: string[];
  /** Everyone who saved it, including `names`. */
  total: number;
  /** The one reason worth keeping as words once the knots say who. */
  note: string | null;
}

/** Reasons that only say who saved it: the KnotStrip replaces these. */
const WHO_ONLY = /^(New from|Saved by) @/;

function str(v: unknown): string | null {
  return typeof v === 'string' && v.length > 0 ? v : null;
}

function strings(v: unknown): string[] {
  return Array.isArray(v) ? v.map(str).filter((x): x is string => x !== null) : [];
}

function count(v: unknown, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= fallback ? n : fallback;
}

/**
 * Reads who is behind a discovery card from its lens/search evidence:
 * new_to_network `friends`, search `friend_names`, hidden_gems `ranked_by`,
 * disagree `loves`/`meh`, like_you `from.username`.
 */
export function cardPeople(place: Pick<DiscoveryResult, 'evidence' | 'reasons'>): CardPeople {
  const e = place.evidence ?? {};
  let names: string[] = [];
  let total = 0;
  if (Array.isArray(e.friends)) {
    names = strings(e.friends);
    total = count(e.friend_count, names.length);
  } else if (Array.isArray(e.friend_names)) {
    names = strings(e.friend_names);
    total = count(e.friend_count, names.length);
  } else if (str(e.ranked_by)) {
    names = [str(e.ranked_by)!];
  } else if (str(e.loves) || str(e.meh)) {
    names = [str(e.loves), str(e.meh)].filter((x): x is string => x !== null);
  } else if (e.from && typeof e.from === 'object' && str((e.from as { username?: unknown }).username)) {
    names = [str((e.from as { username?: unknown }).username)!];
  }
  const unique = Array.from(new Set(names));
  const reason = place.reasons.find((r) => !WHO_ONLY.test(r)) ?? null;
  return { names: unique, total: Math.max(total, unique.length), note: withoutOwner(reason, unique) };
}

/** "@dee's #1 of 4 cafes" beside dee's knot reads as "#1 of 4 cafes": the strip already names her. */
function withoutOwner(note: string | null, names: string[]): string | null {
  if (!note || names.length !== 1) return note;
  const prefix = `@${names[0].replace(/^@/, '')}'s `;
  return note.startsWith(prefix) ? note.slice(prefix.length) : note;
}
