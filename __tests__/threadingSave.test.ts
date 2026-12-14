import { justSaved } from '../features/places/saveTransition';
import { threadingPoint } from '../features/places/threadingPath';

describe('threadingPoint', () => {
  const from = { x: 100, y: 500 };
  const to = { x: 200, y: 100 };
  const LEN = 80;

  test('starts at the place', () => {
    expect(threadingPoint(0, 0, from, to, LEN)).toEqual(from);
  });

  test('rises to the left end of the string', () => {
    expect(threadingPoint(1, 0, from, to, LEN)).toEqual({ x: 160, y: 100 });
  });

  test('slides along the string to its centre', () => {
    expect(threadingPoint(1, 1, from, to, LEN)).toEqual(to);
    expect(threadingPoint(1, 0.5, from, to, LEN)).toEqual({ x: 180, y: 100 });
  });

  test('clamps progress outside 0..1', () => {
    expect(threadingPoint(-1, 2, from, to, LEN)).toEqual(threadingPoint(0, 1, from, to, LEN));
  });
});

describe('justSaved', () => {
  test('fires when the same place goes from unsaved to saved', () => {
    expect(justSaved({ placeId: 'a', saved: false }, { placeId: 'a', saved: true })).toBe(true);
  });

  test('does not fire on first load, for an already-saved place, or on removal', () => {
    expect(justSaved(null, { placeId: 'a', saved: true })).toBe(false);
    expect(justSaved({ placeId: 'a', saved: true }, { placeId: 'a', saved: true })).toBe(false);
    expect(justSaved({ placeId: 'a', saved: true }, { placeId: 'a', saved: false })).toBe(false);
  });

  test('does not fire when switching to another place', () => {
    expect(justSaved({ placeId: 'a', saved: false }, { placeId: 'b', saved: true })).toBe(false);
  });
});
