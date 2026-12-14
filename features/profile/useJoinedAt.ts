import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { unwrap } from '../../lib/errors';

/**
 * When a profile was created. `fetchProfile` (lib/api/social) doesn't select
 * it, so this reads the one column directly; users.created_at is granted to
 * authenticated readers (migration 20261026000000). Only used for the
 * "since the beta" caption, so a failure just hides the caption.
 */
export function useJoinedAt(userId: string | null) {
  return useQuery({
    queryKey: ['profile-joined', userId],
    enabled: !!userId,
    staleTime: Infinity,
    queryFn: async () => {
      const row = unwrap(await supabase.from('users').select('created_at').eq('id', userId!).maybeSingle()) as { created_at: string | null } | null;
      return row?.created_at ?? null;
    },
  });
}
