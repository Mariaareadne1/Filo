import { cardPeople } from '../features/discover/cardPeople';

describe('cardPeople', () => {
  test('new_to_network: friends become knots and the "New from" line is dropped', () => {
    const r = cardPeople({ evidence: { friends: ['ada', 'cal', 'dee'], friend_count: 6 }, reasons: ['New from @ada and 5 more'] });
    expect(r).toEqual({ names: ['ada', 'cal', 'dee'], total: 6, note: null });
  });

  test('search: friend_names with a "Saved by" reason keeps the other reason as a note', () => {
    const r = cardPeople({
      evidence: { friend_names: ['ada'], friend_count: 1 },
      reasons: ['Saved by @ada', '6 min walk'],
    });
    expect(r).toEqual({ names: ['ada'], total: 1, note: '6 min walk' });
  });

  test('hidden_gems: the ranker is the knot and their rank stays as words', () => {
    const r = cardPeople({ evidence: { ranked_by: 'dee', position: 1, of: 4 }, reasons: ["@dee's #1 of 4 cafes", 'Only 2 people have pinned it'] });
    expect(r.names).toEqual(['dee']);
    expect(r.note).toBe('#1 of 4 cafes');
  });

  test('disagree: both friends are tied on', () => {
    expect(cardPeople({ evidence: { loves: 'ada', meh: 'cal' }, reasons: [] }).names).toEqual(['ada', 'cal']);
  });

  test('like_you: the taste twin is tied on', () => {
    expect(cardPeople({ evidence: { from: { username: 'dee' } }, reasons: ['x'] }).names).toEqual(['dee']);
  });

  test('count-only lenses have no knots, just the reason', () => {
    const r = cardPeople({ evidence: { recent_pinners: 12, window_days: 14 }, reasons: ['12 people pinned it in the last 14 days'] });
    expect(r).toEqual({ names: [], total: 0, note: '12 people pinned it in the last 14 days' });
  });

  test('a friend_count lower than the names shown never undercounts', () => {
    expect(cardPeople({ evidence: { friends: ['a', 'b'], friend_count: 1 }, reasons: [] }).total).toBe(2);
  });
});
