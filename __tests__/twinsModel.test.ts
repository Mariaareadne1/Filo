import { closestTwin, computeTwins, matchPercent, type RankingRow } from '../features/social/twinsModel';
import { tasteMatch } from '../lib/tasteMatch';

function list(user: string, username: string, category: RankingRow['category'], places: string[]): RankingRow[] {
  return places.map((place_id, i) => ({ user_id: user, place_id, category, position: i + 1, user: { username } }));
}

const SIX = ['a', 'b', 'c', 'd', 'e', 'f'];

describe('computeTwins', () => {
  test('picks the best-matching other user per category and counts my lists', () => {
    // Arrange
    const rows = [
      ...list('me', 'me', 'cafe', SIX),
      ...list('dee', 'dee', 'cafe', SIX),
      ...list('ola', 'ola', 'cafe', ['a', 'b', 'c', 'e', 'd', 'f']),
      ...list('me', 'me', 'bar', ['x']),
    ];
    // Act
    const { twins, myCounts } = computeTwins(rows, 'me');
    // Assert
    expect(twins).toHaveLength(1);
    expect(twins[0]).toMatchObject({ category: 'cafe', userId: 'dee', username: 'dee' });
    expect(myCounts).toMatchObject({ cafe: 6, bar: 1, food: 0 });
  });

  test('ignores thin overlap and opposite taste', () => {
    const rows = [
      ...list('me', 'me', 'food', SIX),
      ...list('few', 'few', 'food', ['a', 'b']),
      ...list('rev', 'rev', 'food', [...SIX].reverse()),
    ];
    expect(computeTwins(rows, 'me').twins).toEqual([]);
  });

  test('reads a username from an array join', () => {
    const rows: RankingRow[] = [
      ...list('me', 'me', 'bar', SIX),
      ...list('dee', 'dee', 'bar', SIX).map((r) => ({ ...r, user: [{ username: 'dee' }] })),
    ];
    expect(computeTwins(rows, 'me').twins[0].username).toBe('dee');
  });
});

describe('closestTwin', () => {
  test('returns null with no twins', () => {
    expect(closestTwin([])).toBeNull();
  });

  test('returns the twin with the highest similarity across categories', () => {
    const rows = [
      ...list('me', 'me', 'cafe', SIX),
      ...list('dee', 'dee', 'cafe', SIX),
      ...list('me', 'me', 'bar', SIX.slice(0, 3)),
      ...list('ola', 'ola', 'bar', SIX.slice(0, 3)),
    ];
    expect(closestTwin(computeTwins(rows, 'me').twins)?.userId).toBe('dee');
  });
});

describe('matchPercent', () => {
  const ranks = (ids: string[]) => new Map(ids.map((id, i) => [id, i + 1]));

  test('identical lists are 100%', () => {
    expect(matchPercent(tasteMatch(ranks(SIX), ranks(SIX)))).toBe(100);
  });

  test('opposite lists clamp to 0%', () => {
    expect(matchPercent(tasteMatch(ranks(SIX), ranks([...SIX].reverse())))).toBe(0);
  });
});
