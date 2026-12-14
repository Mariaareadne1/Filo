import { useCallback, useEffect, useRef, useState } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { usePlaceDetail } from '../../lib/hooks';
import { useSession } from '../../lib/session';
import { justSaved, type SavedSnapshot } from './saveTransition';
import type { ThreadingRun } from './ThreadingBead';

/** Roughly where the Been / Want control sits below the sheet's top edge. */
const CONTROL_DROP = 150;
/** The string floats just above the sheet. */
const STRING_LIFT = 40;

interface Box { width: number; height: number }

/**
 * Threading on save for the place sheet: watches your pin on the open place
 * (the same cached query PlaceDetail reads) and, when it flips from unsaved to
 * saved, returns a run that lifts the bead from the sheet onto a string just
 * above it. `sheetTop` is the sheet's animated top edge.
 */
export function useSheetThreading(placeId: string | null, sheetTop: SharedValue<number>, box: Box) {
  const { userId } = useSession();
  const detail = usePlaceDetail(placeId);
  const [run, setRun] = useState<ThreadingRun | null>(null);
  const last = useRef<SavedSnapshot | null>(null);

  const place = detail.data?.place ?? null;
  const saved = detail.data ? detail.data.pins.some((p) => p.user_id === userId) : null;

  useEffect(() => {
    if (!placeId || !place || saved === null || place.id !== placeId) return;
    const next = { placeId, saved };
    if (justSaved(last.current, next) && box.width > 0) {
      const top = sheetTop.get();
      const x = box.width / 2;
      setRun({ from: { x, y: top + CONTROL_DROP }, to: { x, y: Math.max(STRING_LIFT, top - STRING_LIFT) }, category: place.category });
    }
    last.current = next;
  }, [placeId, place, saved, box.width, sheetTop]);

  const onDone = useCallback(() => setRun(null), []);
  return { run, onDone };
}
