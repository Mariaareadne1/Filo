import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { fetchPlace } from '../../lib/api/pins';
import type { DiscoveryResult } from '../../lib/api/discovery';
import { toUserMessage, UserFacingError } from '../../lib/errors';
import { useSavePin } from '../../lib/hooks';
import { useSession } from '../../lib/session';
import { myMarksKeys } from './useMyMarks';

function without(set: ReadonlySet<string>, id: string): ReadonlySet<string> {
  const next = new Set(set);
  next.delete(id);
  return next;
}

/**
 * Tearing a stamp saves its place as Want to go, with the same save the
 * place sheet uses (useSavePin → save_pin). The place is marked torn here
 * at once, so the stub stays put while the save is in flight; it is
 * dropped once your pins have the place (or restored if the save fails).
 * The feel (feel.tear) is the caller's, so it lands on the release itself.
 */
export function useTearToSave() {
  const { userId } = useSession();
  const qc = useQueryClient();
  const { mutateAsync } = useSavePin();
  const [torn, setTorn] = useState<ReadonlySet<string>>(() => new Set());

  const tear = useCallback(async (place: DiscoveryResult) => {
    const id = place.placeId;
    setTorn((prev) => new Set([...prev, id]));
    try {
      const row = await fetchPlace(id);
      if (!row) throw new UserFacingError("This place isn't available any more.");
      await mutateAsync({ place: row, status: 'want_to_go', impression: null });
      await qc.refetchQueries({ queryKey: myMarksKeys(userId).pins });
      setTorn((prev) => without(prev, id));
    } catch (e) {
      setTorn((prev) => without(prev, id));
      Alert.alert("Couldn't save", toUserMessage(e));
    }
  }, [mutateAsync, qc, userId]);

  return { torn, tear };
}
