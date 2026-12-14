import { useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import type { FollowState } from '../../lib/api/social';
import { feel } from '../../design/feel';
import { PressableScale, Text } from '../../design/primitives';
import { makeStyles, useTheme } from '../../design/theme';
import { CONTROL, RADIUS, SPACE } from '../../design/tokens';
import { KnotTie } from './KnotTie';
import { followLabel } from './followLabel';

const KNOT_SMALL = 16;
const KNOT_LARGE = 20;

interface FollowButtonProps {
  /** What the server says right now. */
  state: FollowState;
  username: string;
  /** Private accounts get "Request to follow" (full size only). */
  isPrivate?: boolean;
  /**
   * Follow or unfollow. Resolves with the new state, rejects on failure;
   * the caller shows the error. The knot moves optimistically before it resolves.
   */
  onToggle: (current: FollowState) => Promise<FollowState>;
  /** Row size (CONTROL.sm) rather than a full-width button. */
  compact?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}


/**
 * The follow button ties a knot (research §3 #3). Tapping Follow cinches
 * your red end and their grey end together with one firm tap, straight away;
 * if the request fails the knot loosens again. Unfollowing loosens it with
 * no haptic. VoiceOver hears what happened.
 */
export function FollowButton({ state, username, isPrivate, onToggle, compact, disabled, style, testID }: FollowButtonProps) {
  const s = useStyles();
  const { colors } = useTheme();
  // While a request is in flight the knot shows where it is going.
  const [optimistic, setOptimistic] = useState<FollowState | null>(null);
  const shown = optimistic ?? state;
  const tied = shown !== 'none';
  const busy = optimistic !== null;
  const handle = username.replace(/^@/, '');

  const press = async () => {
    if (busy) return;
    const from = state;
    const tying = from === 'none';
    setOptimistic(tying ? (isPrivate ? 'pending' : 'active') : 'none');
    if (tying) feel.cinch();
    try {
      const next = await onToggle(from);
      AccessibilityInfo.announceForAccessibility(
        next === 'active' ? `Following @${handle}` : next === 'pending' ? `Requested to follow @${handle}` : `Unfollowed @${handle}`,
      );
    } catch {
      // The caller alerts; the knot goes back to how it was.
    } finally {
      setOptimistic(null);
    }
  };

  const primary = !tied;
  const fg = primary ? colors.onInk : colors.ink;
  const label = followLabel(shown, isPrivate, compact);
  return (
    <PressableScale
      onPress={press}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${label} @${handle}`}
      accessibilityHint={tied ? `Unfollows @${handle}` : `Follows @${handle}`}
      accessibilityState={{ busy, disabled: !!disabled }}
      hitSlop={compact ? SPACE.xs : undefined}
      testID={testID}
      style={[s.button, compact ? s.compact : s.full, { backgroundColor: primary ? colors.ink : colors.surfaceSunk }, style]}
    >
      <KnotTie tied={tied} size={compact ? KNOT_SMALL : KNOT_LARGE} otherColor={primary ? colors.onInk : undefined} />
      <Text variant="bodyStrong" style={{ color: fg }}>{label}</Text>
      {busy && !compact ? <ActivityIndicator color={fg} style={s.spinner} /> : null}
    </PressableScale>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    button: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACE.sm,
      borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline,
    },
    full: { minHeight: CONTROL.lg, borderRadius: RADIUS.md, paddingHorizontal: SPACE.lg },
    compact: { minHeight: CONTROL.sm, borderRadius: RADIUS.sm, paddingHorizontal: SPACE.md },
    spinner: { marginLeft: SPACE.xs },
  }),
);
