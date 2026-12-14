import { supabase } from '../supabase';
import { unwrap } from '../errors';
import { normalizeCategory, type Category } from '../categories';

/** One moment you placed a place in your list: "#4 of 6" on a date. */
export interface RankHistoryEntry {
  position: number;
  total: number;
  recordedAt: string;
}

/** How one person's rank of a place moved, oldest first (RLS mirrors rankings). */
export async function fetchRankHistory(userId: string, placeId: string, category: Category): Promise<RankHistoryEntry[]> {
  const rows = unwrap(
    await supabase
      .from('ranking_history')
      .select('position, total, recorded_at')
      .eq('user_id', userId)
      .eq('place_id', placeId)
      .eq('category', category)
      .order('recorded_at', { ascending: true })
      .limit(50),
  ) as { position: number; total: number; recorded_at: string }[];
  return rows.map((r) => ({ position: r.position, total: r.total, recordedAt: r.recorded_at }));
}

/** Places you ranked that someone you follow also ranked: the braid twists on the map. */
export async function fetchCrossedPlaceIds(): Promise<string[]> {
  const rows = unwrap(await supabase.rpc('get_crossed_places')) as { place_id: string; friend_count: number }[] | null;
  return (rows ?? []).map((r) => r.place_id);
}

export interface CrossedFriend {
  id: string;
  username: string;
  position: number;
}

/** Two people you follow, who don't follow each other, both rank a place in their top 3 (§4). */
export interface ThreadsCrossing {
  placeId: string;
  placeName: string;
  category: Category;
  a: CrossedFriend;
  b: CrossedFriend;
  crossedAt: string;
}

interface ThreadsCrossedRow {
  place_id: string;
  place_name: string;
  category: string;
  a_id: string;
  a_username: string;
  a_position: number;
  b_id: string;
  b_username: string;
  b_position: number;
  crossed_at: string;
}

export async function fetchThreadsCrossed(limit = 10): Promise<ThreadsCrossing[]> {
  const rows = unwrap(await supabase.rpc('get_threads_crossed', { p_limit: limit })) as ThreadsCrossedRow[] | null;
  return (rows ?? []).map((r) => ({
    placeId: r.place_id,
    placeName: r.place_name,
    category: normalizeCategory(r.category) ?? 'experience',
    // The higher-ranked friend first: "@a and @b" reads from the closest thread.
    ...(r.a_position <= r.b_position
      ? { a: { id: r.a_id, username: r.a_username, position: r.a_position }, b: { id: r.b_id, username: r.b_username, position: r.b_position } }
      : { a: { id: r.b_id, username: r.b_username, position: r.b_position }, b: { id: r.a_id, username: r.a_username, position: r.a_position } }),
    crossedAt: r.crossed_at,
  }));
}
