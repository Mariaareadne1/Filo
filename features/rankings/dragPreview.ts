/**
 * Live numbering while a bead is dragged along your rank string
 * (docs/research-intentional-design.md §3 #11). Pure, so it's unit-tested.
 */

export interface DragState {
  /** Index the bead was lifted from. */
  from: number;
  /** Index of the gap it's hovering over now. */
  to: number;
}

/**
 * The 1-based number row `index` would have if the bead were dropped now.
 * The dragged bead takes `to`; the beads it passes shift one place to close
 * the gap it left. With no drag, a row keeps its own number.
 */
export function previewPosition(index: number, drag: DragState | null): number {
  if (!drag || drag.from === drag.to) return index + 1;
  const { from, to } = drag;
  if (index === from) return to + 1;
  if (from < to && index > from && index <= to) return index;
  if (to < from && index >= to && index < from) return index + 2;
  return index + 1;
}

/** Which ends of the string the gap under the dragged bead touches. */
export function gapEnds(to: number, count: number): { isFirst: boolean; isLast: boolean } {
  return { isFirst: to <= 0, isLast: to >= count - 1 };
}
