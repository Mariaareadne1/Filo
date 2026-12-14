import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { unwrap } from '../../lib/errors';
import { CATEGORIES, type Category } from '../../lib/categories';
import { TOP_N, type RankedPlace } from './topFive';

type Raw = { category: Category; position: number; place_id: string; place: { name: string } | { name: string }[] | null };

/**
 * The first five of each of a user's lists. `fetchRankingSummary` keeps only
 * three names per category, so the share card and the Spool read their own.
 */
async function fetchTopRanked(userId: string): Promise<RankedPlace[]> {
  const rows = unwrap(
    await supabase
      .from('rankings')
      .select('category, position, place_id, place:places!inner(name)')
      .eq('user_id', userId)
      .lte('position', TOP_N)
      .order('position', { ascending: true }),
  ) as unknown as Raw[];
  return rows
    .filter((r) => (CATEGORIES as readonly string[]).includes(r.category))
    .map((r) => ({
      placeId: r.place_id,
      category: r.category,
      position: r.position,
      name: (Array.isArray(r.place) ? r.place[0] : r.place)?.name ?? '',
    }));
}

export function useTopRanked(userId: string | null) {
  return useQuery({ queryKey: ['rankings', 'top-five', userId], queryFn: () => fetchTopRanked(userId!), enabled: !!userId });
}
