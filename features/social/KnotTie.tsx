import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type WithSpringConfig,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../design/theme';
import { MOTION, THREAD_WIDTH } from '../../design/tokens';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/**
 * Critically damped (damping = 2·√(stiffness·mass)): the knot cinches in
 * about half a second and never bounces past tight.
 */
const STIFFNESS = 170;
export const CINCH_SPRING: WithSpringConfig = {
  stiffness: STIFFNESS,
  mass: 1,
  damping: 2 * Math.sqrt(STIFFNESS),
  overshootClamping: true,
};

/** Aspect of the drawing: two ends meeting in the middle. */
const ASPECT = 1.6;

interface KnotTieProps {
  /** Tied (following) or loose. Changing it plays the cinch or the loosening. */
  tied: boolean;
  /** Height of the drawing in pt; width follows. */
  size?: number;
  /** False jumps straight to the state (first render, skipped intros). */
  animate?: boolean;
  /** Slower or faster pull; defaults to the cinch spring. */
  spring?: WithSpringConfig;
  /** Grey end's colour; defaults to the friend thread. */
  otherColor?: string;
}

/**
 * Two loose ends — red from you, grey from them — drift together, cross and
 * cinch into a knot (research §3 #3). Loosening plays it backwards. Under
 * Reduce Motion the two states crossfade instead of moving.
 *
 * The geometry is one function of progress p (0 loose, 1 tied), so the same
 * drawing serves the follow button and the onboarding origin story.
 */
export function KnotTie({ tied, size = 20, animate = true, spring = CINCH_SPRING, otherColor }: KnotTieProps) {
  const { colors, reduceMotion } = useTheme();
  const target = tied ? 1 : 0;
  const p = useSharedValue(target);
  const w = size * ASPECT;
  const stroke = Math.max(THREAD_WIDTH, size / 10);
  const grey = otherColor ?? colors.threadFriend;

  useEffect(() => {
    if (!animate) { p.value = target; return; }
    p.value = reduceMotion ? withTiming(target, { duration: MOTION.fadeMs }) : withSpring(target, spring);
  }, [target, animate, reduceMotion, spring, p]);

  const redProps = useAnimatedProps(() => ({ d: strandPath(p.value, w, size, 'mine') }));
  const greyProps = useAnimatedProps(() => ({ d: strandPath(p.value, w, size, 'theirs') }));
  const loopProps = useAnimatedProps(() => ({ d: loopPath(p.value, w, size), strokeOpacity: Math.min(1, p.value * 1.4) }));
  const looseFade = useAnimatedStyle(() => ({ opacity: 1 - p.value }));
  const tiedFade = useAnimatedStyle(() => ({ opacity: p.value }));

  const line = { strokeWidth: stroke, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

  if (reduceMotion) {
    // Crossfade between two still drawings; nothing travels.
    const still = (q: number) => (
      <Svg width={w} height={size}>
        <Path d={strandPath(q, w, size, 'theirs')} stroke={grey} {...line} />
        {q > 0 ? <Path d={loopPath(q, w, size)} stroke={grey} {...line} /> : null}
        <Path d={strandPath(q, w, size, 'mine')} stroke={colors.thread} {...line} />
      </Svg>
    );
    return (
      <View style={{ width: w, height: size }} accessible={false} importantForAccessibility="no-hide-descendants">
        <Animated.View style={[StyleSheet.absoluteFill, looseFade]}>{still(0)}</Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, tiedFade]}>{still(1)}</Animated.View>
      </View>
    );
  }

  return (
    <View style={{ width: w, height: size }} accessible={false} importantForAccessibility="no-hide-descendants">
      <Svg width={w} height={size}>
        <AnimatedPath animatedProps={greyProps} stroke={grey} {...line} />
        <AnimatedPath animatedProps={loopProps} stroke={grey} {...line} />
        {/* Your end is drawn last: it crosses over theirs. */}
        <AnimatedPath animatedProps={redProps} stroke={colors.thread} {...line} />
      </Svg>
    </View>
  );
}

const lerp = (a: number, b: number, t: number) => {
  'worklet';
  return a + (b - a) * t;
};

/**
 * One strand. Loose: it hangs from its edge with slack and stops short of
 * the middle. Tied: it runs past the middle, crossing the other strand.
 */
export function strandPath(p: number, w: number, h: number, side: 'mine' | 'theirs'): string {
  'worklet';
  const mid = h / 2;
  const sag = h * 0.3;
  const dir = side === 'mine' ? 1 : -1;
  const x0 = side === 'mine' ? h * 0.1 : w - h * 0.1;
  const tip = side === 'mine' ? lerp(w * 0.34, w * 0.64, p) : lerp(w * 0.66, w * 0.36, p);
  // Loose ends droop; tied ends lift and cross slightly above / below centre.
  const tipY = lerp(mid + sag, mid + dir * h * -0.18, p);
  const c1x = x0 + dir * w * 0.14;
  const c1y = lerp(mid + sag * 0.2, mid, p);
  const c2x = tip - dir * w * 0.1;
  const c2y = lerp(mid + sag, mid + dir * h * 0.22, p);
  return `M${x0.toFixed(2)} ${mid.toFixed(2)} C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${tip.toFixed(2)} ${tipY.toFixed(2)}`;
}

/** The turn of the knot itself: grows from nothing and pulls tight as p → 1. */
export function loopPath(p: number, w: number, h: number): string {
  'worklet';
  const cx = w / 2;
  const cy = h / 2;
  const r = lerp(h * 0.02, h * 0.2, Math.min(1, p * 1.2)) * lerp(1.3, 1, p);
  return `M${(cx - r).toFixed(2)} ${cy.toFixed(2)} a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0 a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0`;
}
