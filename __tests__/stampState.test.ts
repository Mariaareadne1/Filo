import {
  TEAR, markLabel, postmarkDate, shouldTear, spokenDate, stampStateOf, tearRotation, visitDateOf,
} from '../features/discover/stampState';

describe('stampStateOf', () => {
  test('a place not on your map is a whole stamp', () => {
    expect(stampStateOf(undefined)).toEqual({ kind: 'whole' });
    expect(stampStateOf(null)).toEqual({ kind: 'whole' });
  });

  test('Want to go leaves a torn stub', () => {
    expect(stampStateOf({ status: 'want_to_go', visitedAt: null })).toEqual({ kind: 'torn' });
  });

  test('a tear still saving shows the stub before the pin lands', () => {
    expect(stampStateOf(null, true)).toEqual({ kind: 'torn' });
  });

  test('Been cancels the stub with the visit date, even mid-tear', () => {
    const mark = { status: 'visited' as const, visitedAt: '2026-11-04T12:00:00Z' };
    expect(stampStateOf(mark)).toEqual({ kind: 'cancelled', visitedOn: '2026-11-04T12:00:00Z' });
    expect(stampStateOf(mark, true).kind).toBe('cancelled');
  });
});

describe('visitDateOf', () => {
  test('a want-to-go pin has no visit date', () => {
    expect(visitDateOf({ status: 'want_to_go', created_at: '2026-01-01', updated_at: null })).toBeNull();
  });

  test('a visited pin dates from its last change, else its creation', () => {
    expect(visitDateOf({ status: 'visited', created_at: '2026-01-01', updated_at: '2026-03-02' })).toBe('2026-03-02');
    expect(visitDateOf({ status: 'visited', created_at: '2026-01-01', updated_at: null })).toBe('2026-01-01');
  });
});

describe('shouldTear', () => {
  const W = 300;

  test('a short drag released slowly springs back', () => {
    expect(shouldTear(W * 0.2, 0, W)).toBe(false);
  });

  test('a drag past the threshold tears, in either direction', () => {
    expect(shouldTear(W * TEAR.commitAt, 0, W)).toBe(true);
    expect(shouldTear(-W * 0.5, 0, W)).toBe(true);
  });

  test('a quick flick tears a little sooner', () => {
    expect(shouldTear(W * 0.2, 900, W)).toBe(true);
    expect(shouldTear(-W * 0.2, -900, W)).toBe(true);
  });

  test('a flick never tears from a nudge or against the drag', () => {
    expect(shouldTear(W * 0.05, 2000, W)).toBe(false);
    expect(shouldTear(W * 0.2, -900, W)).toBe(false);
  });

  test('bad input never tears', () => {
    expect(shouldTear(NaN, 0, W)).toBe(false);
    expect(shouldTear(200, 0, 0)).toBe(false);
  });
});

describe('tearRotation', () => {
  test('leans with the pull and is capped', () => {
    expect(tearRotation(0, 300)).toBe(0);
    expect(tearRotation(150, 300)).toBeCloseTo(TEAR.maxRotateDeg / 2);
    expect(tearRotation(-900, 300)).toBe(-TEAR.maxRotateDeg);
    expect(tearRotation(10, 0)).toBe(0);
  });
});

describe('postmark dates', () => {
  test('sets the day and month over the year', () => {
    expect(postmarkDate('2026-11-04T12:00:00')).toEqual({ dayMonth: '4 NOV', year: '2026' });
  });

  test('reads the date in full for VoiceOver', () => {
    expect(spokenDate('2026-11-04T12:00:00')).toBe('4 November 2026');
  });

  test('no or bad dates give nothing', () => {
    expect(postmarkDate(null)).toBeNull();
    expect(postmarkDate('not a date')).toBeNull();
    expect(spokenDate(undefined)).toBeNull();
  });
});

describe('markLabel', () => {
  test('says nothing for a place that is not yours', () => {
    expect(markLabel(null)).toBe('');
  });

  test('names your rank first, then Been with its date, then Want to go', () => {
    expect(markLabel({ rank: 2, status: 'visited', visitedAt: null })).toBe('. Your #2');
    expect(markLabel({ rank: null, status: 'visited', visitedAt: '2026-11-04T12:00:00' })).toBe('. Been, 4 November 2026');
    expect(markLabel({ rank: null, status: 'visited', visitedAt: null })).toBe('. Been');
    expect(markLabel({ rank: null, status: 'want_to_go', visitedAt: null })).toBe('. Want to go');
    expect(markLabel(null, true)).toBe('. Want to go');
  });
});
