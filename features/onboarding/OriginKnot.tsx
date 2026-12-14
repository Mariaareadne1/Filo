import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { PressableScale, Text } from '../../design/primitives';
import { makeStyles, useTheme } from '../../design/theme';
import { HIT, MOTION, SPACE } from '../../design/tokens';
import { KnotTie } from '../social/KnotTie';

/** A slower pull than the follow cinch: the ends drift before they tie. Still critically damped. */
const DRIFT_STIFFNESS = 40;
const DRIFT = { stiffness: DRIFT_STIFFNESS, mass: 1, damping: 2 * Math.sqrt(DRIFT_STIFFNESS), overshootClamping: true };
const START_DELAY_MS = 350;
const SIZE = 56;

/**
 * The app's origin, once, at the top of Welcome (research §4): two thread
 * ends, yours red and a friend's grey, drift together and tie. "Filo began
 * with two friends and a list of places." Tap to skip straight to the knot.
 * Reduce Motion shows the tied knot, still.
 */
export function OriginKnot() {
  const s = useStyles();
  const { reduceMotion } = useTheme();
  const [tied, setTied] = useState(reduceMotion);
  const [skipped, setSkipped] = useState(reduceMotion);

  useEffect(() => {
    if (reduceMotion) { setTied(true); setSkipped(true); return; }
    const t = setTimeout(() => setTied(true), START_DELAY_MS);
    return () => clearTimeout(t);
  }, [reduceMotion]);

  const skip = () => { setSkipped(true); setTied(true); };

  return (
    <PressableScale onPress={skip} pressedScale={1} disabled={skipped && tied} style={s.wrap}
      accessibilityRole="image" accessibilityLabel="Two threads tied in a knot. Filo began with two friends and a list of places.">
      <KnotTie tied={tied} size={SIZE} spring={DRIFT} animate={!skipped} />
      <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(MOTION.fadeMs * 2).delay(START_DELAY_MS * 3)}>
        <Text variant="callout" tone="secondary">Filo began with two friends and a list of places.</Text>
      </Animated.View>
    </PressableScale>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    wrap: { alignSelf: 'flex-start', gap: SPACE.sm, minHeight: HIT },
  }),
);

