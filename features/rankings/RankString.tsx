import { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { RankedPlace } from '../../lib/api/rankings';
import type { Category } from '../../lib/categories';
import { Text } from '../../design/primitives';
import { Bead, ThreadRow } from '../../design/Thread';
import { makeStyles } from '../../design/theme';
import { BEAD, HIT, MOTION, SPACE, THREAD_WIDTH } from '../../design/tokens';
import { beadCenter, rowTop, stringHeight, twistPose, type StringMetrics } from './stringLayout';

/** Rail the string runs down; as wide as the hero bead so both share one axis. */
const RAIL = BEAD.hero;
/** Gap opened for the hero bead while it's still looking for its place. */
const GAP_SLACK = BEAD.hero + SPACE.lg;
/** The gap once it lands: the string tightens around the bead. */
const GAP_TIGHT = BEAD.hero + SPACE.xs;
/** String opacity while slack / once tight. */
const SLACK_OPACITY = 0.55;
const METRICS: StringMetrics = { rowHeight: HIT, gap: GAP_SLACK, pad: SPACE.lg };
/**
 * The number a pool bead shows. The pool is your list sorted by rank with the
 * place being ranked left out, so its order (not the stored positions, which
 * still count the place when you re-rank it) gives the numbers. Once the new
 * place lands at `rank`, everything from there down moves one place.
 */
export function shownPosition(index: number, rank: number | null): number {
  const position = index + 1;
  return rank !== null && position >= rank ? position + 1 : position;
}

/** Room left of the rail for the twisting bead (it swings about this far past the rail). */
const TWIST_ROOM = 32;

/** Each half of the "too close to call" twist (together, then apart). */
const TWIST_MS = 260;
const TWIST_EASE = Easing.inOut(Easing.cubic);

/** Centre of the new bead and of pool row `rivalIndex`'s bead, for the twist. */
function twistCentres(slot: number, gap: number, rivalIndex: number) {
  'worklet';
  const m = { ...METRICS, gap };
  return { hero: beadCenter(slot, m), rival: rowTop(rivalIndex, slot, m) + METRICS.rowHeight / 2 };
}

interface RankStringProps {
  pool: RankedPlace[];
  /** Target slot for the new bead (see stringLayout.beadSlot). */
  slot: number;
  /** Pool index of the place it's being compared with, if any. */
  rivalIndex: number | null;
  /** The final rank once resolved; the bead lands when this is set. */
  rank: number | null;
  category: Category;
  /** The place being ranked, labelled beside its bead. */
  name: string;
  reduceMotion: boolean;
  /** Called once each time the bead comes to rest in its final slot. */
  onLanded: () => void;
  /** Pool index of the rival when the answer was "too close to call": the two beads twist before settling. */
  tieIndex?: number | null;
}

/**
 * Your ranked places as beads on a vertical string, with the new place's
 * hero bead sliding between them (docs/design-language.md §7).
 */
export function RankString({ pool, slot, rivalIndex, rank, category, name, reduceMotion, onLanded, tieIndex = null }: RankStringProps) {
  const s = useStyles();
  const scrollRef = useRef<ScrollView>(null);
  const [viewport, setViewport] = useState(0);
  const done = rank !== null;

  const slotSV = useSharedValue(slot);
  const gapSV = useSharedValue(GAP_SLACK);
  const tightSV = useSharedValue(0);
  const beadOpacity = useSharedValue(1);
  const twistSV = useSharedValue(0);
  const tieSV = useSharedValue(-1);

  // Move the bead whenever its target slot or resolution changes.
  useEffect(() => {
    const land = (finished?: boolean) => {
      'worklet';
      if (!finished || !done) return;
      if (!reduceMotion) {
        gapSV.value = withSpring(GAP_TIGHT, MOTION.gentle);
        tightSV.value = withSpring(1, MOTION.gentle);
      } else {
        gapSV.value = GAP_TIGHT;
        tightSV.value = 1;
      }
      scheduleOnRN(onLanded);
    };
    if (!done) {
      gapSV.value = reduceMotion ? GAP_SLACK : withSpring(GAP_SLACK, MOTION.gentle);
      tightSV.value = reduceMotion ? 0 : withSpring(0, MOTION.gentle);
    }
    const twisting = done && tieIndex !== null && !reduceMotion;
    tieSV.value = twisting ? tieIndex : -1;
    twistSV.value = 0;
    if (reduceMotion) {
      // No sliding, no twist: jump to the slot and fade the bead in there.
      slotSV.value = slot;
      beadOpacity.value = 0;
      beadOpacity.value = withTiming(1, { duration: MOTION.fadeMs }, land);
    } else if (twisting) {
      // Too close to call: the two beads twist together, then part and the
      // string tightens with the new one just above its rival.
      beadOpacity.value = 1;
      slotSV.value = withSpring(slot, MOTION.snappy);
      twistSV.value = withSequence(
        withTiming(1, { duration: TWIST_MS, easing: TWIST_EASE }),
        withTiming(0, { duration: TWIST_MS, easing: TWIST_EASE }, land),
      );
    } else {
      beadOpacity.value = 1;
      slotSV.value = withSpring(slot, MOTION.snappy, land);
    }
    // onLanded is stable from the parent; re-running on it would restart the slide.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slot, done, reduceMotion, tieIndex]);

  // Keep the bead in view on long lists.
  useEffect(() => {
    if (viewport <= 0) return;
    const y = beadCenter(slot, METRICS) - viewport / 2;
    scrollRef.current?.scrollTo({ y: Math.max(0, y), animated: !reduceMotion });
  }, [slot, viewport, reduceMotion]);

  const stringStyle = useAnimatedStyle(() => ({
    opacity: SLACK_OPACITY + (1 - SLACK_OPACITY) * tightSV.value,
  }));
  const beadStyle = useAnimatedStyle(() => ({
    opacity: beadOpacity.value,
    transform: [{ translateY: beadCenter(slotSV.value, { ...METRICS, gap: gapSV.value }) - BEAD.hero / 2 }],
  }));

  const heroTwistStyle = useAnimatedStyle(() => {
    if (tieSV.value < 0 || twistSV.value === 0) return { transform: [] };
    const c = twistCentres(slotSV.value, gapSV.value, tieSV.value);
    const pose = twistPose(twistSV.value, c.hero, c.rival);
    return { transform: [{ translateX: pose.heroDx }, { translateY: pose.heroDy }, { rotate: `${pose.rotate}deg` }] };
  });

  const onLayout = (e: LayoutChangeEvent) => setViewport(e.nativeEvent.layout.height);

  return (
    <ScrollView ref={scrollRef} style={s.scroll} onLayout={onLayout} showsVerticalScrollIndicator={false}>
      <View style={[s.content, { height: stringHeight(pool.length, METRICS) }]}>
        <Animated.View style={[s.string, stringStyle]} pointerEvents="none" />
        {pool.map((p, i) => (
          <StringRow key={p.placeId} place={p} index={i} total={pool.length}
            isRival={!done && i === rivalIndex} slot={slotSV} gap={gapSV} twist={twistSV} tie={tieSV}
            shown={shownPosition(i, rank)} />
        ))}
        <Animated.View style={[s.hero, beadStyle]} accessible={false} importantForAccessibility="no-hide-descendants">
          <Animated.View style={heroTwistStyle}>
            <Bead size={BEAD.hero} n={rank ?? undefined} category={rank === null ? category : undefined} />
          </Animated.View>
          <Text variant="bodyStrong" numberOfLines={1} style={s.heroName}>{name}</Text>
        </Animated.View>
      </View>
    </ScrollView>
  );
}

interface StringRowProps {
  place: RankedPlace;
  index: number;
  total: number;
  isRival: boolean;
  slot: SharedValue<number>;
  gap: SharedValue<number>;
  /** Twist progress (0..1) and the pool index taking part in it (−1 for none). */
  twist: SharedValue<number>;
  tie: SharedValue<number>;
  /** Its number on the string: one lower once the new place lands above it. */
  shown: number;
}

function StringRow({ place, index, total, isRival, slot, gap, twist, tie, shown }: StringRowProps) {
  const s = useStyles();
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: rowTop(index, slot.value, { ...METRICS, gap: gap.value }) }],
  }));
  const beadStyle = useAnimatedStyle(() => {
    if (tie.value !== index || twist.value === 0) return { transform: [] };
    const c = twistCentres(slot.value, gap.value, index);
    const pose = twistPose(twist.value, c.hero, c.rival);
    return { transform: [{ translateX: pose.rivalDx }, { translateY: pose.rivalDy }, { rotate: `${pose.rotate}deg` }] };
  });
  return (
    <Animated.View style={[s.row, style]}>
      <ThreadRow tone="mine" railWidth={RAIL} isFirst={index === 0} isLast={index === total - 1}
        knot={<Animated.View style={beadStyle}><Bead n={shown} size={BEAD.list} /></Animated.View>} style={s.threadRow}>
        <View style={s.rowText}>
          <Text variant={isRival ? 'bodyStrong' : 'callout'} tone={isRival ? 'primary' : 'secondary'} numberOfLines={1}>
            {place.name}
          </Text>
        </View>
      </ThreadRow>
    </Animated.View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    // The scroll view clips its children, and the "too close to call" twist
    // swings the hero bead left of the rail. Widen the scroll view to the left
    // and indent the content by the same amount, so nothing moves on screen
    // but the swing has room.
    scroll: { flex: 1, marginLeft: -TWIST_ROOM },
    content: { position: 'relative', marginLeft: TWIST_ROOM },
    string: {
      position: 'absolute', left: (RAIL - THREAD_WIDTH) / 2, width: THREAD_WIDTH,
      top: METRICS.pad, bottom: METRICS.pad, borderRadius: THREAD_WIDTH / 2, backgroundColor: c.thread,
    },
    row: { position: 'absolute', top: 0, left: 0, right: 0, height: METRICS.rowHeight },
    threadRow: { height: METRICS.rowHeight },
    rowText: { flex: 1, justifyContent: 'center' },
    hero: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: SPACE.lg - SPACE.xs },
    heroName: { flex: 1 },
  }),
);
