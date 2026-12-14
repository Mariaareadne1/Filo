import {
  beadCenter,
  beadSlot,
  rowShift,
  rowTop,
  stringHeight,
  twistPose,
  TWIST_PULL,
} from '../features/rankings/stringLayout';
import { nextCompareState } from '../lib/rankInsert';
import { shownPosition } from '../features/rankings/RankString';

const M = { rowHeight: 44, gap: 60, pad: 16 };

describe('beadSlot', () => {
  test('starts beside the middle item when the search has not begun', () => {
    expect(beadSlot(5, null, null)).toBe(2);
    expect(beadSlot(4, null, null)).toBe(2);
  });

  test('sits just above the rival (window midpoint) mid-search', () => {
    expect(beadSlot(8, { lo: 0, hi: 8 }, null)).toBe(4);
    expect(beadSlot(8, { lo: 5, hi: 8 }, null)).toBe(6);
  });

  test('moves up on "better" and down past the rival on "worse"', () => {
    const start = beadSlot(8, { lo: 0, hi: 8 }, null);
    const better = nextCompareState(0, 8, 'better');
    const worse = nextCompareState(0, 8, 'worse');
    if (better.done || worse.done) throw new Error('expected open windows');
    expect(beadSlot(8, better.window, null)).toBeLessThan(start);
    expect(beadSlot(8, worse.window, null)).toBeGreaterThan(start);
  });

  test('resolves to rank − 1 once ranked', () => {
    expect(beadSlot(5, { lo: 0, hi: 5 }, 1)).toBe(0);
    expect(beadSlot(5, null, 6)).toBe(5);
  });

  test('clamps out-of-range ranks and handles an empty pool', () => {
    expect(beadSlot(3, null, 99)).toBe(3);
    expect(beadSlot(3, null, 0)).toBe(0);
    expect(beadSlot(0, null, null)).toBe(0);
    expect(beadSlot(0, null, 1)).toBe(0);
  });

  test('agrees with the resolved rank for every final answer path', () => {
    const n = 6;
    for (let target = 0; target <= n; target++) {
      let lo = 0;
      let hi = n;
      let rank: number | null = null;
      while (rank === null) {
        const mid = Math.floor((lo + hi) / 2);
        const res = nextCompareState(lo, hi, target <= mid ? 'better' : 'worse');
        if (res.done) rank = res.rank;
        else ({ lo, hi } = res.window);
      }
      expect(beadSlot(n, { lo, hi }, rank)).toBe(target);
    }
  });
});

describe('rowShift', () => {
  test('pushes items at or below the slot fully, leaves items above', () => {
    expect(rowShift(1, 2)).toBe(0);
    expect(rowShift(2, 2)).toBe(1);
    expect(rowShift(5, 2)).toBe(1);
  });

  test('opens the gap partway while the bead is between slots', () => {
    expect(rowShift(2, 2.5)).toBeCloseTo(0.5);
  });
});

describe('geometry', () => {
  test('the bead gap sits between the rows either side of its slot', () => {
    const slot = 2;
    const above = rowTop(slot - 1, slot, M) + M.rowHeight;
    const below = rowTop(slot, slot, M);
    expect(below - above).toBe(M.gap);
    expect(beadCenter(slot, M)).toBe(above + M.gap / 2);
  });

  test('content height fits every row and the gap', () => {
    expect(stringHeight(3, M)).toBe(16 * 2 + 3 * 44 + 60);
    expect(stringHeight(0, M)).toBe(16 * 2 + 60);
  });
});

describe('twistPose (too close to call)', () => {
  test('leaves both beads where the layout put them at rest', () => {
    const p = twistPose(0, 100, 160);
    expect(p.heroDx).toBeCloseTo(0);
    expect(p.heroDy).toBeCloseTo(0);
    expect(p.rivalDx).toBeCloseTo(0);
    expect(p.rivalDy).toBeCloseTo(0);
    expect(p.rotate).toBe(0);
  });

  test('draws the two beads together and turns them at the height of the twist', () => {
    const p = twistPose(1, 100, 160);
    const hero = { x: p.heroDx, y: 100 + p.heroDy };
    const rival = { x: p.rivalDx, y: 160 + p.rivalDy };
    const dist = Math.hypot(rival.x - hero.x, rival.y - hero.y);
    expect(dist).toBeCloseTo(60 * (1 - TWIST_PULL));
    expect(p.heroDx).not.toBeCloseTo(0);
    expect(p.rotate).toBeGreaterThan(0);
  });

  test('turns about their shared midpoint', () => {
    const p = twistPose(0.6, 100, 160);
    expect((100 + p.heroDy + 160 + p.rivalDy) / 2).toBeCloseTo(130);
    expect(p.heroDx + p.rivalDx).toBeCloseTo(0);
  });
});

describe('shownPosition', () => {
  it('numbers the pool by order while comparing', () => {
    expect([0, 1, 2].map((i) => shownPosition(i, null))).toEqual([1, 2, 3]);
  });

  it('moves everything from the landing slot down by one', () => {
    expect([0, 1, 2].map((i) => shownPosition(i, 2))).toEqual([1, 3, 4]);
  });

  it('ignores stale stored positions when re-ranking (place left out of the pool)', () => {
    // Re-ranking your #1 of 2: the pool is just the old #2, which must show as
    // #1 above the place landing at #2.
    expect(shownPosition(0, 2)).toBe(1);
  });
});
