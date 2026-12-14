/**
 * The "Your thread" widget's data contract (pure, no native code).
 *
 * The app writes this snapshot as a JSON string into the shared App Group;
 * the WidgetKit extension (targets/widget/ThreadWidget.swift) decodes the
 * same shape. Bump `version` if the shape changes and teach the Swift
 * decoder both versions.
 */
import { CATEGORIES, CATEGORY_META, type Category } from './categories';
import type { RankedPlace, RankingSummary } from './api/rankings';

export const WIDGET_TOP_N = 5;
export const WIDGET_SNAPSHOT_VERSION = 1;
/** Widgets have little room; long names are truncated again in SwiftUI. */
const MAX_NAME_LENGTH = 40;

export interface WidgetPlace {
  name: string;
  rank: number;
}

export interface WidgetSnapshot {
  version: number;
  category: Category | null;
  /** Heading, e.g. "Your cafes". */
  title: string;
  places: WidgetPlace[];
  updatedAt: string;
}

/** The person's longest list; ties go to the shared category order. */
export function pickWidgetCategory(summary: readonly RankingSummary[] | undefined): Category | null {
  if (!summary?.length) return null;
  const ranked = summary.filter((s) => s.count > 0);
  if (!ranked.length) return null;
  const order = (c: Category) => CATEGORIES.indexOf(c);
  const best = [...ranked].sort((a, b) => b.count - a.count || order(a.category) - order(b.category))[0];
  return best.category;
}

export function buildWidgetSnapshot(
  category: Category | null,
  rankings: readonly RankedPlace[],
  now: Date = new Date(),
): WidgetSnapshot {
  const places = category
    ? [...rankings]
        .sort((a, b) => a.position - b.position)
        .map((r) => ({ name: r.name.trim().slice(0, MAX_NAME_LENGTH), rank: r.position }))
        .filter((p) => p.name.length > 0)
        .slice(0, WIDGET_TOP_N)
    : [];
  return {
    version: WIDGET_SNAPSHOT_VERSION,
    category,
    title: category ? `Your ${CATEGORY_META[category].plural}` : 'Your thread',
    places,
    updatedAt: now.toISOString(),
  };
}
