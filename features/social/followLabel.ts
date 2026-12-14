import type { FollowState } from '../../lib/api/social';

/** What the follow button says. Compact buttons keep "Follow" even for private accounts. */
export function followLabel(state: FollowState, isPrivate = false, compact = false): string {
  if (state === 'active') return 'Following';
  if (state === 'pending') return 'Requested';
  return isPrivate && !compact ? 'Request to follow' : 'Follow';
}
