import { gapEnds, previewPosition } from '../features/rankings/dragPreview';

const numbers = (count: number, drag: { from: number; to: number } | null) =>
  Array.from({ length: count }, (_, i) => previewPosition(i, drag));

describe('previewPosition', () => {
  test('keeps every number when nothing is dragged', () => {
    expect(numbers(4, null)).toEqual([1, 2, 3, 4]);
  });

  test('keeps every number while the bead hovers over its own gap', () => {
    expect(numbers(4, { from: 2, to: 2 })).toEqual([1, 2, 3, 4]);
  });

  test('dragging down: the bead takes the new number and the ones it passed move up', () => {
    // Lift #1 and hover over #3's gap.
    expect(numbers(5, { from: 0, to: 2 })).toEqual([3, 1, 2, 4, 5]);
  });

  test('dragging up: the bead takes the new number and the ones it passed move down', () => {
    // Lift #5 and hover at the top.
    expect(numbers(5, { from: 4, to: 0 })).toEqual([2, 3, 4, 5, 1]);
  });

  test('always previews a full, gapless set of numbers', () => {
    for (let from = 0; from < 6; from++) {
      for (let to = 0; to < 6; to++) {
        expect([...numbers(6, { from, to })].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6]);
      }
    }
  });

  test('matches the order the list would have after the drop', () => {
    const list = ['a', 'b', 'c', 'd', 'e'];
    const from = 1;
    const to = 3;
    const after = [...list];
    const [moved] = after.splice(from, 1);
    after.splice(to, 0, moved);
    list.forEach((id, i) => expect(after.indexOf(id) + 1).toBe(previewPosition(i, { from, to })));
  });
});

describe('gapEnds', () => {
  test('marks the ends of the string', () => {
    expect(gapEnds(0, 4)).toEqual({ isFirst: true, isLast: false });
    expect(gapEnds(3, 4)).toEqual({ isFirst: false, isLast: true });
    expect(gapEnds(1, 4)).toEqual({ isFirst: false, isLast: false });
    expect(gapEnds(0, 1)).toEqual({ isFirst: true, isLast: true });
  });
});
