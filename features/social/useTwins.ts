import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { unwrap } from '../../lib/errors';
import { computeTwins, type RankingRow, type TwinsResult } from './twinsModel';

/** RLS hides private lists you can't see, so this only compares visible rankings. */
async function fetchTwins(me: string): Promise<TwinsResult> {
  const rows = unwrap(
    await supabase.from('rankings').select('user_id, place_id, category, position, user:users!inner(username), place:places!inner(name)').limit(5000),
  ) as unknown as RankingRow[];
  return computeTwins(rows, me);
}

/** Taste twins for the signed-in user; shared by the Twins screen and the profile. */
export function useTwins(me: string | null | undefined) {
  return useQuery({ queryKey: ['twins', me], queryFn: () => fetchTwins(me!), enabled: !!me });
}
