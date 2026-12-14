import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { Category } from '../../lib/categories';
import { feel } from '../../design/feel';
import { Bead } from '../../design/Thread';
import { makeStyles, useTheme } from '../../design/theme';
import { BEAD, MOTION, THREAD_WIDTH } from '../../design/tokens';
import { threadingPoint, type Point } from './threadingPath';

/** Length of the short string the bead is threaded onto. */
export const THREADING_STRING = 88;
/** Critically damped (dampingRatio 1): it arrives and stops, no bounce. */
const RISE = { duration: 240, dampingRatio: 1 } as const;
const SLIDE = { duration: 200, dampingRatio: 1 } as const;
/** A beat on the string before the flow moves on. */
const HOLD_MS = 120;
const SIZE = BEAD.list;

export interface ThreadingRun {
  /** Where the bead leaves from (the place / the control that saved it). */
  from: Point;
  /** Centre of the short string it's threaded onto. */
  to: Point;
  category: Category;
}

interface Props {
  /** Set to start threading; null renders nothing. */
  run: ThreadingRun | null;
  /** Called once the bead is on the string (after a short hold). */
  onDone: () => void;
}

/**
 * Threading on save (docs/research-intentional-design.md §3 #2): the place's
 * bead rises, turning red in flight (it's becoming yours), and slides onto a
 * short red string. One `feel.thread` as it lands. Reduce Motion: the bead
 * and string fade in on the spot. A decorative overlay: it never takes touches
 * and VoiceOver skips it.
 */
export function ThreadingBead({ run, onDone }: Props) {
  const s = useStyles();
  const { reduceMotion } = useTheme();
  const rise = useSharedValue(0);
  const slide = useSharedValue(0);
  const fade = useSharedValue(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (!run) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const threaded = () => {
      feel.thread(run.category);
      timer = setTimeout(() => doneRef.current(), HOLD_MS);
    };
    if (reduceMotion) {
      rise.value = 1;
      slide.value = 1;
      fade.value = 0;
      fade.value = withTiming(1, { duration: MOTION.fadeMs }, (ok) => { if (ok) scheduleOnRN(threaded); });
    } else {
      rise.value = 0;
      slide.value = 0;
      fade.value = withTiming(1, { duration: MOTION.fadeMs });
      rise.value = withSpring(1, RISE, (ok) => {
        if (ok) slide.value = withSpring(1, SLIDE, (ok2) => { if (ok2) scheduleOnRN(threaded); });
      });
    }
    return () => { if (timer) clearTimeout(timer); };
    // The shared values are stable; restart only for a new run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, reduceMotion]);

  const from = run?.from ?? { x: 0, y: 0 };
  const to = run?.to ?? { x: 0, y: 0 };

  const beadStyle = useAnimatedStyle(() => {
    const p = threadingPoint(rise.value, slide.value, from, to, THREADING_STRING);
    return { opacity: fade.value, transform: [{ translateX: p.x - SIZE / 2 }, { translateY: p.y - SIZE / 2 }] };
  });
  // The bead turns red on the way up.
  const redStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, rise.value * 1.6) }));
  const stringStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  if (!run) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[s.string, { left: to.x - THREADING_STRING / 2, top: to.y - THREAD_WIDTH / 2 }, stringStyle]} />
      <Animated.View style={[s.bead, beadStyle]}>
        <Bead size={SIZE} tone="friend" category={run.category} />
        <Animated.View style={[StyleSheet.absoluteFill, redStyle]}>
          <Bead size={SIZE} category={run.category} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    string: { position: 'absolute', width: THREADING_STRING, height: THREAD_WIDTH, borderRadius: THREAD_WIDTH / 2, backgroundColor: c.thread },
    bead: { position: 'absolute', top: 0, left: 0, width: SIZE, height: SIZE },
  }),
);
