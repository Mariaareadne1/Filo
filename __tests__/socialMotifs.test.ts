import { BRAID_MAX_TWISTS, braidGeometry, computeTwins, sharedPlaces, type RankingRow } from '../features/social/twinsModel';
import { SPOOL_STOPS, TOP_FIVE_STOP, groupByMonth, monthAtStop, stopAt, woundAt } from '../features/profile/spoolModel';
import { rankedCategories, selectTopFive, type RankedPlace } from '../features/share/topFive';
import { isBetaMember } from '../features/profile/beta';
import { followLabel } from '../features/social/followLabel';

// Local-time ISO dates, so month grouping doesn't depend on the test machine's zone.
const at = (y: number, m: number, d = 15) => new Date(y, m, d, 12).toISOString();

describe('braid geometry', () => {
  test('one twist per shared place', () => {
    expect(braidGeometry(3).twists).toBe(3);
    expect(braidGeometry(7).twists).toBe(7);
  });

  test('more overlap makes a longer, thicker braid', () => {
    const few = braidGeometry(3);
    const many = braidGeometry(10);
    expect(many.width).toBeGreaterThan(few.width);
    expect(many.strand).toBeGreaterThan(few.strand);
  });

  test('caps twists and reports the rest as hidden', () => {
    const g = braidGeometry(BRAID_MAX_TWISTS + 4);
    expect(g.twists).toBe(BRAID_MAX_TWISTS);
    expect(g.hidden).toBe(4);
  });

  test('never exceeds the width it is given, and survives bad input', () => {
    expect(braidGeometry(12, 200).width).toBe(200);
    expect(braidGeometry(Number.NaN)).toMatchObject({ twists: 0, hidden: 0 });
    expect(braidGeometry(-3).twists).toBe(0);
  });
});

describe('shared places on the braid', () => {
  test('lists places you both ranked, in your order, with names', () => {
    const mine = new Map([['a', 2], ['b', 1], ['c', 3]]);
    const theirs = new Map([['a', 1], ['b', 5]]);
    const names = new Map([['a', 'Hungarian Pastry'], ['b', 'Joe']]);
    expect(sharedPlaces(mine, theirs, names)).toEqual([
      { placeId: 'b', name: 'Joe' },
      { placeId: 'a', name: 'Hungarian Pastry' },
    ]);
  });

  test('computeTwins carries the shared places, one per twist', () => {
    const six = ['a', 'b', 'c', 'd', 'e', 'f'];
    const rows: RankingRow[] = ['me', 'dee'].flatMap((u) => six.map((place_id, i) => ({
      user_id: u, place_id, category: 'cafe' as const, position: i + 1, user: { username: u }, place: { name: place_id.toUpperCase() },
    })));
    const [twin] = computeTwins(rows, 'me').twins;
    expect(twin.shared).toHaveLength(twin.match.overlap);
    expect(braidGeometry(twin.match.overlap).twists).toBe(twin.shared.length);
    expect(twin.shared[0]).toEqual({ placeId: 'a', name: 'A' });
  });
});

describe('spool month grouping', () => {
  const pin = (id: string, created_at: string) => ({ id, name: id, category: 'cafe' as const, created_at });

  test('puts each pin in its month, January first, in saved order', () => {
    const months = groupByMonth([pin('late-jan', at(2026, 0, 30)), pin('mar', at(2026, 2)), pin('early-jan', at(2026, 0, 2))], 2026);
    expect(months).toHaveLength(12);
    expect(months[0].map((p) => p.id)).toEqual(['early-jan', 'late-jan']);
    expect(months[2].map((p) => p.id)).toEqual(['mar']);
    expect(months[11]).toEqual([]);
  });

  test('drops other years and bad dates', () => {
    const months = groupByMonth([pin('old', at(2025, 5)), pin('bad', 'not a date'), pin('ok', at(2026, 5))], 2026);
    expect(months.flat().map((p) => p.id)).toEqual(['ok']);
  });

  test('scrubber stops: wound, twelve months, then the top five', () => {
    expect(SPOOL_STOPS).toBe(14);
    expect(monthAtStop(0)).toBeNull();
    expect(monthAtStop(1)).toBe(0);
    expect(monthAtStop(12)).toBe(11);
    expect(monthAtStop(TOP_FIVE_STOP)).toBeNull();
    expect(woundAt(0)).toBe(12);
    expect(woundAt(4)).toBe(8);
    expect(woundAt(TOP_FIVE_STOP)).toBe(0);
    expect(stopAt(-2)).toBe(0);
    expect(stopAt(6.6)).toBe(7);
    expect(stopAt(99)).toBe(TOP_FIVE_STOP);
    expect(stopAt(Number.NaN)).toBe(0);
  });
});

describe('top five', () => {
  const r = (placeId: string, category: RankedPlace['category'], position: number): RankedPlace => ({ placeId, name: placeId, category, position });

  test('within a category: first five by position', () => {
    const rows = [6, 2, 4, 1, 3, 5].map((n) => r(`c${n}`, 'cafe', n)).concat([r('b1', 'bar', 1)]);
    expect(selectTopFive(rows, 'cafe').map((p) => p.position)).toEqual([1, 2, 3, 4, 5]);
  });

  test('overall: every #1 before any #2, longer lists first', () => {
    const rows = [r('c1', 'cafe', 1), r('c2', 'cafe', 2), r('c3', 'cafe', 3), r('b1', 'bar', 1), r('f1', 'food', 1), r('f2', 'food', 2)];
    expect(selectTopFive(rows).map((p) => p.placeId)).toEqual(['c1', 'f1', 'b1', 'c2', 'f2']);
  });

  test('skips nameless or invalid rows and handles short lists', () => {
    const rows = [r('ok', 'bar', 1), { ...r('nameless', 'bar', 2), name: '' }, r('zero', 'bar', 0)];
    expect(selectTopFive(rows, 'bar').map((p) => p.placeId)).toEqual(['ok']);
    expect(selectTopFive([], 'bar')).toEqual([]);
  });

  test('ranked categories keep the app order', () => {
    expect(rankedCategories([r('a', 'retail', 1), r('b', 'cafe', 1)])).toEqual(['cafe', 'retail']);
  });
});

describe('since the beta', () => {
  test('profiles created before 1 June 2026 are beta members', () => {
    expect(isBetaMember('2026-03-10T12:00:00Z')).toBe(true);
    expect(isBetaMember('2026-06-01T00:00:00Z')).toBe(false);
    expect(isBetaMember('2026-11-01T00:00:00Z')).toBe(false);
  });

  test('missing or bad dates are not', () => {
    expect(isBetaMember(null)).toBe(false);
    expect(isBetaMember(undefined)).toBe(false);
    expect(isBetaMember('soon')).toBe(false);
  });
});

describe('follow button label', () => {
  test('names the state, and asks politely on private accounts', () => {
    expect(followLabel('none')).toBe('Follow');
    expect(followLabel('none', true)).toBe('Request to follow');
    expect(followLabel('none', true, true)).toBe('Follow');
    expect(followLabel('pending')).toBe('Requested');
    expect(followLabel('active')).toBe('Following');
  });
});
