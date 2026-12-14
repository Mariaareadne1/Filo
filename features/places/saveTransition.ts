/** What the sheet last knew about your pin on the place it shows. */
export interface SavedSnapshot {
  placeId: string;
  /** True once the place is on your map (Been or Want). */
  saved: boolean;
}

/**
 * True when the same place went from not-yours to yours between two
 * snapshots: the moment to thread its bead. Opening a place you'd already
 * saved, or switching to another place, never counts.
 */
export function justSaved(prev: SavedSnapshot | null, next: SavedSnapshot | null): boolean {
  if (!prev || !next) return false;
  return prev.placeId === next.placeId && !prev.saved && next.saved;
}
