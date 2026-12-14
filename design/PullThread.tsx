import { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { feel } from './feel';
import { useTheme } from './theme';
import { BEAD, THREAD_WIDTH } from './tokens';

/** Pull this far (pt) and the thread goes taut: release refreshes. */
export const TAUT_AT = 72;
const SWING_MS = 520;

/**
 * Pull the thread to refresh (docs/design-language.md §11). The system
 * spinner is hidden; in its place a red thread hangs from the top edge and
 * stretches with your finger. It goes taut at the threshold (one selection
 * tick), and while loading the bead at its end swings gently.
 *
 * Usage, on any Animated scroll view:
 *   const pull = usePullThread(onRefresh);
 *   <Animated.ScrollView onScroll={pull.onScroll} scrollEventThrottle={16} refreshControl={pull.refreshControl}>
 *   <PullThread pull={pull} top={insets.top} />   // sibling, above the list
 */
export function usePullThread(onRefresh: () => Promise<unknown> | void) {
  const pullY = useSharedValue(0);
  const [refreshing, setRefreshing] = useState(false);

  const onScroll = useAnimatedScrollHandler((e) => {
    pullY.value = Math.max(0, -e.contentOffset.y);
  });

  const run = useCallback(async () => {
    setRefreshing(true);
    try { await onRefresh(); } finally { setRefreshing(false); }
  }, [onRefresh]);

  const refreshControl = (
    <RefreshControl refreshing={refreshing} onRefresh={run} tintColor="transparent" colors={['transparent']} progressBackgroundColor="transparent" />
  );

  return { pullY, refreshing, onScroll, refreshControl };
}

interface PullThreadProps {
  pull: { pullY: SharedValue<number>; refreshing: boolean };
  /** Where the thread is tied: usually the safe-area top. */
  top: number;
}

export function PullThread({ pull, top }: PullThreadProps) {
  const { colors, reduceMotion } = useTheme();
  const swing = useSharedValue(0);
  const { pullY, refreshing } = pull;

  // One tick as the thread crosses the threshold, either way.
  useAnimatedReaction(
    () => pullY.value >= TAUT_AT,
    (taut, was) => { if (taut && was === false) scheduleOnRN(feel.taut); },
  );

  useAnimatedReaction(
    () => refreshing,
    (on) => {
      swing.value = on && !reduceMotion
        ? withRepeat(withSequence(withTiming(1, { duration: SWING_MS }), withTiming(-1, { duration: SWING_MS })), -1, true)
        : withTiming(0, { duration: 120 });
    },
    [refreshing, reduceMotion],
  );

  const length = () => {
    'worklet';
    return refreshing ? Math.max(pullY.value, TAUT_AT * 0.6) : Math.min(pullY.value, TAUT_AT * 1.4);
  };

  const string = useAnimatedStyle(() => ({
    height: length(),
    opacity: pullY.value > 4 || refreshing ? 1 : 0,
    transform: [{ rotate: `${swing.value * 6}deg` }],
  }));
  const bead = useAnimatedStyle(() => {
    const taut = pullY.value >= TAUT_AT || refreshing;
    return { transform: [{ scale: taut ? 1 : 0.7 }], opacity: pullY.value > 4 || refreshing ? 1 : 0 };
  });

  return (
    <View pointerEvents="none" style={[s.anchor, { top }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[s.string, string]}>
        <View style={[s.line, { backgroundColor: colors.thread }]} />
        <Animated.View style={[s.bead, { backgroundColor: colors.thread }, bead]} />
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  anchor: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 5 },
  string: { alignItems: 'center', transformOrigin: 'top' },
  line: { flex: 1, width: THREAD_WIDTH, borderRadius: THREAD_WIDTH / 2 },
  bead: { width: BEAD.dot, height: BEAD.dot, borderRadius: BEAD.dot / 2, marginTop: -2 },
});
