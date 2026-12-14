import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { qk } from '../../lib/queryClient';
import { supabase } from '../../lib/supabase';
import { unwrap } from '../../lib/errors';
import { useUserPins } from '../../lib/hooks';
import { useSession } from '../../lib/session';
import type { PinStatus } from '../../lib/api/pins';
import { visitDateOf } from './stampState';

/**
 * A place on your map: `rank` is your position in its category, if ranked;
 * `visitedAt` is when you went, for Been pins (see visitDateOf).
 */
export interface MyMark {
  rank: number | null;
  status: PinStatus;
  visitedAt: string | null;
}

/** The two queries behind your marks, so a refresh can refetch exactly these. */
export const myMarksKeys = (userId: string | null) => ({
  pins: [...qk.pinsAll, 'user', userId] as const,
  ranks: [...qk.rankingsAll, 'positions', userId ?? ''] as const,
});

/**
 * Which discovery results are already yours, so cards can show your red
 * bead and stamps their stub. Reads your pins (shared cache) and your
 * ranking positions; both keys sit under pins/rankings so every save or
 * rerank refreshes them.
 */
export function useMyMarks(): Map<string, MyMark> {
  const { userId } = useSession();
  const pins = useUserPins(userId);
  const ranks = useQuery({
    queryKey: myMarksKeys(userId).ranks,
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async () =>
      unwrap(await supabase.from('rankings').select('place_id, position').eq('user_id', userId!)) as
        { place_id: string; position: number }[],
  });
  return useMemo(() => {
    const rankBy = new Map((ranks.data ?? []).map((r) => [r.place_id, r.position]));
    return new Map((pins.data ?? []).map((p) => [p.place_id, {
      rank: rankBy.get(p.place_id) ?? null,
      status: p.status,
      visitedAt: visitDateOf(p),
    }]));
  }, [pins.data, ranks.data]);
}
