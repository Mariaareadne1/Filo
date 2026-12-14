import { buildWidgetSnapshot, pickWidgetCategory, WIDGET_TOP_N } from '../lib/widgetSnapshot';
import type { RankedPlace, RankingSummary } from '../lib/api/rankings';

const place = (name: string, position: number): RankedPlace => ({
  placeId: `id-${position}`,
  name,
  neighborhood: null,
  address: '',
  position,
});

describe('pickWidgetCategory', () => {
  test('returns null when the person has ranked nothing', () => {
    expect(pickWidgetCategory([])).toBeNull();
    expect(pickWidgetCategory(undefined)).toBeNull();
  });

  test('picks the longest list', () => {
    const summary: RankingSummary[] = [
      { category: 'cafe', count: 2, top: [] },
      { category: 'bar', count: 7, top: [] },
      { category: 'food', count: 3, top: [] },
    ];
    expect(pickWidgetCategory(summary)).toBe('bar');
  });

  test('breaks ties by the shared category order', () => {
    const summary: RankingSummary[] = [
      { category: 'retail', count: 4, top: [] },
      { category: 'food', count: 4, top: [] },
    ];
    expect(pickWidgetCategory(summary)).toBe('food');
  });

  test('ignores empty categories', () => {
    expect(pickWidgetCategory([{ category: 'cafe', count: 0, top: [] }])).toBeNull();
  });
});

describe('buildWidgetSnapshot', () => {
  const now = new Date('2026-12-13T12:00:00Z');

  test('returns an empty snapshot when there is no category', () => {
    expect(buildWidgetSnapshot(null, [], now)).toEqual({
      version: 1,
      category: null,
      title: 'Your thread',
      places: [],
      updatedAt: now.toISOString(),
    });
  });

  test('keeps the top five in rank order with category copy', () => {
    const rankings = [6, 2, 1, 4, 3, 5].map((n) => place(`Place ${n}`, n));
    const snap = buildWidgetSnapshot('cafe', rankings, now);
    expect(snap.category).toBe('cafe');
    expect(snap.title).toBe('Your cafes');
    expect(snap.places).toHaveLength(WIDGET_TOP_N);
    expect(snap.places.map((p) => p.rank)).toEqual([1, 2, 3, 4, 5]);
    expect(snap.places[0]).toEqual({ name: 'Place 1', rank: 1 });
  });

  test('drops blank names and trims long ones', () => {
    const long = 'A'.repeat(80);
    const snap = buildWidgetSnapshot('bar', [place('  ', 1), place(long, 2)], now);
    expect(snap.places).toHaveLength(1);
    expect(snap.places[0].rank).toBe(2);
    expect(snap.places[0].name.length).toBeLessThanOrEqual(40);
  });

  test('does not mutate the input list', () => {
    const rankings = [place('B', 2), place('A', 1)];
    const copy = rankings.map((r) => ({ ...r }));
    buildWidgetSnapshot('food', rankings, now);
    expect(rankings).toEqual(copy);
  });
});
