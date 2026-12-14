import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Bead } from '../../design/Thread';
import { makeStyles } from '../../design/theme';
import { BEAD, MOTION, THREAD_WIDTH } from '../../design/tokens';

/** ThreadRow's default rail: the string runs down its centre. */
export const RANK_RAIL = 32;
/** How far a bead lifts off the string while it's being dragged. */
const LIFT_SCALE = 1.25;
/** The ring around a lifted bead sits this far outside it. */
const RING_GAP = 3;

interface LiftBeadProps {
  /** The number it shows: its live preview position while a drag is on. */
  n: number;
  mine: boolean;
  /** True for the bead being dragged. */
  lifted: boolean;
  reduceMotion: boolean;
}

/**
 * A bead in your rankings list. While it's dragged it lifts off the string
 * (scales up on a critically damped spring) and gets a red ring: it's yours,
 * in your hand. Reduce Motion: the ring only, no scale.
 */
export function LiftBead({ n, mine, lifted, reduceMotion }: LiftBeadProps) {
  const s = useStyles();
  const lift = useSharedValue(lifted ? 1 : 0);

  useEffect(() => {
    const target = lifted ? 1 : 0;
    lift.value = reduceMotion ? target : withSpring(target, MOTION.snappy);
  }, [lifted, reduceMotion, lift]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: reduceMotion ? 1 : 1 + (LIFT_SCALE - 1) * lift.value }],
  }));

  return (
    <Animated.View style={[s.wrap, style]}>
      {lifted && mine ? <View style={s.ring} /> : null}
      <Bead n={n} tone={mine ? 'mine' : 'friend'} />
    </Animated.View>
  );
}

interface StringGapProps {
  /** The gap is at the top of the string: no line above its middle. */
  isFirst: boolean;
  /** The gap is at the bottom: no line below its middle. */
  isLast: boolean;
  /** Inset of the list content, so the line meets the rows' rail. */
  inset: number;
}

/**
 * Drawn in the gap a lifted bead leaves (DraggableFlatList's placeholder):
 * just the string, so it stays unbroken while the bead is off it.
 */
export function StringGap({ isFirst, isLast, inset }: StringGapProps) {
  const s = useStyles();
  const left = inset + (RANK_RAIL - THREAD_WIDTH) / 2;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[s.gapLine, { left, top: isFirst ? '50%' : 0, bottom: isLast ? '50%' : 0 }]} />
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    wrap: { alignItems: 'center', justifyContent: 'center' },
    ring: {
      position: 'absolute',
      width: BEAD.list + RING_GAP * 2 + THREAD_WIDTH * 2,
      height: BEAD.list + RING_GAP * 2 + THREAD_WIDTH * 2,
      borderRadius: (BEAD.list + RING_GAP * 2 + THREAD_WIDTH * 2) / 2,
      borderWidth: THREAD_WIDTH,
      borderColor: c.thread,
    },
    gapLine: { position: 'absolute', width: THREAD_WIDTH, borderRadius: THREAD_WIDTH / 2, backgroundColor: c.thread },
  }),
);
