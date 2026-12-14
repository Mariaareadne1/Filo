import { beadHeights, buildThreadHistory, describeThreadHistory, MAX_BEADS } from '../features/places/threadHistoryModel';
import { threadsCrossedLine } from '../features/social/crossed/threadsCrossedLine';

const at = (position: number, total: number, recordedAt: string) => ({ position, total, recordedAt });

describe('buildThreadHistory', () => {
  test('one moment is not a history', () => {
    expect(buildThreadHistory([at(2, 5, '2026-03-15T12:00:00Z')], { position: 2, total: 5 })).toHaveLength(1);
  });

  test('#4 in March then #2 in May', () => {
    const beads = buildThreadHistory(
      [at(4, 6, '2026-03-15T12:00:00Z'), at(2, 7, '2026-05-15T12:00:00Z')],
      { position: 2, total: 7 },
    );
    expect(beads.map((b) => [b.position, b.label])).toEqual([[4, 'Mar'], [2, 'May']]);
  });

  test('re-ranking into the same slot is not a kink', () => {
    const beads = buildThreadHistory(
      [at(1, 1, '2026-03-15T12:00:00Z'), at(1, 2, '2026-04-15T12:00:00Z'), at(2, 2, '2026-05-15T12:00:00Z')],
      { position: 2, total: 2 },
    );
    expect(beads.map((b) => b.position)).toEqual([1, 2]);
    expect(beads[0].label).toBe('Mar');
  });

  test('appends your live rank when it shifted since (e.g. a place above was removed)', () => {
    const beads = buildThreadHistory([at(3, 5, '2026-03-15T12:00:00Z')], { position: 2, total: 4 });
    expect(beads.map((b) => [b.position, b.label, b.at])).toEqual([[3, 'Mar', '2026-03-15T12:00:00Z'], [2, 'Now', null]]);
  });

  test('no history, no beads (even with a live rank)', () => {
    expect(buildThreadHistory([], { position: 1, total: 1 })).toEqual([]);
  });

  test('adds the year when the strip spans years, and keeps only the latest beads', () => {
    const entries = Array.from({ length: MAX_BEADS + 2 }, (_, i) =>
      at((i % 2) + 1, 3, `${2025 + Math.floor(i / 6)}-0${(i % 6) + 1}-15T12:00:00Z`));
    const beads = buildThreadHistory(entries, null);
    expect(beads).toHaveLength(MAX_BEADS);
    expect(beads[beads.length - 1].label).toBe('Feb ’26');
  });
});

test('beadHeights: best rank at the top, flat when it never moved', () => {
  expect(beadHeights([{ position: 4 }, { position: 2 }, { position: 3 }])).toEqual([1, 0, 0.5]);
  expect(beadHeights([{ position: 2 }, { position: 2 }])).toEqual([0.5, 0.5]);
});

test('describeThreadHistory reads the strip aloud', () => {
  const beads = buildThreadHistory([at(4, 6, '2026-03-15T12:00:00Z')], { position: 2, total: 7 });
  expect(describeThreadHistory(beads)).toBe('Your rank over time: #4 of 6 in March 2026, then now #2 of 7.');
});

test('threadsCrossedLine', () => {
  expect(threadsCrossedLine({ a: { id: '1', username: 'ada', position: 1 }, b: { id: '2', username: 'cal', position: 2 }, placeName: 'Hungarian Pastry Shop' }))
    .toBe('@ada and @cal both rank Hungarian Pastry Shop near the top');
});
