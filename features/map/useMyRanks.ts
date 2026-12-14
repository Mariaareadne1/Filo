import { useQueries } from '@tanstack/react-query';
import { qk } from '../../lib/queryClient';
import { fetchRankings } from '../../lib/api/rankings';
import { CATEGORIES } from '../../lib/categories';
import { rankLookup, type MyRanks } from './mapModel';

// Module-level so useQueries memoizes the combined Map between renders.
const combine = (results: readonly { data?: readonly { placeId: string; position: number }[] }[]): MyRanks =>
  rankLookup(results.map((r) => r.data));

/**
 * Your rank positions across every category, for rank numerals on your beads
 * and the thread. Shares query keys with useRankings(), so the Rankings
 * screen's cache and every pin/rank invalidation (qk.rankingsAll) apply here.
 * Ranks are decoration: while loading or on error the map simply shows
 * unranked beads.
 */
export function useMyRanks(userId: string | null): MyRanks {
  return useQueries({
    queries: CATEGORIES.map((category) => ({
      queryKey: qk.rankings(userId ?? '', category),
      queryFn: () => fetchRankings(userId!, category),
      enabled: !!userId,
    })),
    combine,
  });
}
