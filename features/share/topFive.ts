import { CATEGORIES, type Category } from '../../lib/categories';

/** Pure top-five selection for the share card and the Spool's last frame. */

export const TOP_N = 5;

export interface RankedPlace {
  placeId: string;
  name: string;
  category: Category;
  /** 1-based position in that category's list. */
  position: number;
}

/**
 * The top five in one category, by position. Without a category, the
 * overall five: every #1 before any #2 (and so on), ties broken by the
 * longer list (more ranked = more considered), then the category order.
 */
export function selectTopFive(rows: readonly RankedPlace[], category?: Category): RankedPlace[] {
  const valid = rows.filter((r) => Number.isFinite(r.position) && r.position >= 1 && r.name);
  if (category) {
    return valid.filter((r) => r.category === category).sort((a, b) => a.position - b.position).slice(0, TOP_N);
  }
  const size = new Map<Category, number>();
  for (const r of valid) size.set(r.category, (size.get(r.category) ?? 0) + 1);
  const order = (c: Category) => CATEGORIES.indexOf(c);
  return [...valid]
    .sort((a, b) => a.position - b.position
      || (size.get(b.category) ?? 0) - (size.get(a.category) ?? 0)
      || order(a.category) - order(b.category))
    .slice(0, TOP_N);
}

/** Categories that have at least one ranked place, in the app's category order. */
export function rankedCategories(rows: readonly RankedPlace[]): Category[] {
  const present = new Set(rows.map((r) => r.category));
  return CATEGORIES.filter((c) => present.has(c));
}
