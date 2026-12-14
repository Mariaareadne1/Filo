import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  ReduceMotion, useAnimatedStyle, useSharedValue, withSpring, withTiming, type AnimatedStyle,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Line } from 'react-native-svg';
import type { DiscoveryResult } from '../../lib/api/discovery';
import { CategoryMark } from '../../design/CategoryMark';
import { feel } from '../../design/feel';
import { Text } from '../../design/primitives';
import { Bead, KnotStrip } from '../../design/Thread';
import { makeStyles, useTheme } from '../../design/theme';
import { BEAD, MOTION, RADIUS, SPACE } from '../../design/tokens';
import { cardPeople } from './cardPeople';
import { StampStub } from './StampStub';
import { TEAR, shouldTear, stampStateOf, tearRotation } from './stampState';
import type { MyMark } from './useMyMarks';

/** Diameter of the half-circle notches cut into the ticket's sides. */
const NOTCH = SPACE.lg;
const MARK = 22;
const DASH_H = 2;
/** How long the torn top takes to leave. */
const FLY_MS = 220;
/** How far past the edge it flies, in stamp widths. */
const FLY_OUT = 1.2;

interface PlaceStampProps {
  place: DiscoveryResult;
  width: number;
  /** Same outer height as a photo card, so the two can sit side by side. */
  minHeight: number;
  mine?: MyMark | null;
  /** Torn just now, before the save reaches your pins. */
  torn?: boolean;
  /** Tearing is offered only when this is set. Called once the top has gone. */
  onTear?: () => void;
  /** A tear grip started (true) or ended (false): the screen holds its scrolling still. */
  onGrip?: (active: boolean) => void;
}

/**
 * A place with no photo, set as a ticket (docs/design-language.md §6):
 * mark, name and area above a perforation; who saved it, and your bead if
 * it's yours, below. Once yours it is a stub: torn (Want to go) or
 * cancelled with a red postmark (Been). Not pressable itself; PlaceCard
 * wraps it and owns the tap.
 */
export function PlaceStamp({ place, width, minHeight, mine, torn = false, onTear, onGrip }: PlaceStampProps) {
  const state = stampStateOf(mine, torn);
  if (state.kind !== 'whole') {
    return <StampStub place={place} width={width} minHeight={minHeight} state={state} mine={mine} />;
  }
  return <TearableTicket place={place} width={width} minHeight={minHeight} mine={mine} onTear={onTear} onGrip={onGrip} />;
}

/**
 * The tear (docs/research-intentional-design.md §3 item 13). Hold the
 * stamp briefly, then drag sideways along the perforation: the top follows
 * the finger, leaning a little. It only tears on release past the
 * threshold; otherwise it springs back, critically damped. The hold is
 * what keeps it out of the carousel's way: a plain swipe scrolls, since
 * any movement before the hold ends fails the tear.
 */
function TearableTicket({ place, width, minHeight, mine, onTear, onGrip }: Omit<PlaceStampProps, 'torn'>) {
  const { reduceMotion } = useTheme();
  const dx = useSharedValue(0);
  const grip = useSharedValue(0);
  const gone = useSharedValue(0);
  const active = useSharedValue(false);

  // Callbacks through refs, so the gesture is built once per stamp and a
  // parent re-render mid-drag (the screen locks its scrolling) can't reset it.
  const latest = useRef({ onTear, onGrip });
  useEffect(() => { latest.current = { onTear, onGrip }; }, [onTear, onGrip]);
  const setGrip = useCallback((on: boolean) => latest.current.onGrip?.(on), []);
  const ripped = useCallback(() => feel.tear(), []);
  const commit = useCallback(() => latest.current.onTear?.(), []);
  const canTear = !!onTear;

  const pan = useMemo(() => Gesture.Pan()
    .enabled(canTear)
    .activateAfterLongPress(TEAR.gripMs)
    .onStart(() => {
      active.value = true;
      grip.value = withTiming(1, { duration: MOTION.fadeMs });
      scheduleOnRN(setGrip, true);
    })
    .onUpdate((e) => { dx.value = e.translationX; })
    .onEnd((e) => {
      if (!shouldTear(e.translationX, e.velocityX, width)) {
        dx.value = withSpring(0, MOTION.snappy);
        return;
      }
      // The rip is felt on release, as the paper gives; the save follows the flight.
      scheduleOnRN(ripped);
      const dir = e.translationX < 0 ? -1 : 1;
      // ReduceMotion.Never: under Reduce Motion the top doesn't travel (see topStyle), but it still fades.
      const fly = { duration: FLY_MS, reduceMotion: ReduceMotion.Never };
      gone.value = withTiming(1, fly);
      dx.value = withTiming(dir * width * FLY_OUT, fly, (done) => {
        if (done) scheduleOnRN(commit);
      });
    })
    .onFinalize(() => {
      if (!active.value) return;
      active.value = false;
      grip.value = withTiming(0, { duration: MOTION.fadeMs });
      scheduleOnRN(setGrip, false);
    }),
  [canTear, width, setGrip, ripped, commit, active, grip, dx, gone]);

  const topStyle = useAnimatedStyle(() => {
    if (reduceMotion) {
      // No travel, no lean: the top fades with the pull instead.
      const pull = Math.min(1, Math.abs(dx.value) / width);
      return { opacity: (1 - 0.6 * pull) * (1 - gone.value), transform: [] };
    }
    return {
      opacity: 1 - gone.value,
      transform: [{ translateX: dx.value }, { rotate: `${tearRotation(dx.value, width)}deg` }],
    };
  }, [reduceMotion, width]);
  const gripStyle = useAnimatedStyle(() => ({ opacity: grip.value }));

  return (
    <GestureDetector gesture={pan}>
      {/* A real native view for the detector to attach to (it can't attach to a flattened one). */}
      <View collapsable={false}>
        <TicketShape width={width} minHeight={minHeight} topStyle={topStyle} gripStyle={gripStyle}
          top={<TicketTop place={place} />} bottom={<TicketBottom place={place} mine={mine} />} />
      </View>
    </GestureDetector>
  );
}

function TicketTop({ place }: { place: DiscoveryResult }) {
  const { colors } = useTheme();
  return (
    <>
      {/* Ink, not the category tint: food's orange reads as Filo red, and red means yours. */}
      <CategoryMark category={place.category} size={MARK} color={colors.ink} />
      <Text variant="placeName" numberOfLines={2}>{place.name}</Text>
      {place.neighborhood ? <Text variant="caption" tone="secondary" numberOfLines={1}>{place.neighborhood}</Text> : null}
    </>
  );
}

function TicketBottom({ place, mine }: { place: DiscoveryResult; mine?: MyMark | null }) {
  const s = useStyles();
  const people = cardPeople(place);
  return (
    <>
      <View style={s.flex}>
        {people.names.length > 0 ? (
          <KnotStrip names={people.names} total={people.total} caption={people.note ?? undefined} />
        ) : people.note ? (
          <Text variant="caption" tone="secondary" numberOfLines={2}>{people.note}</Text>
        ) : null}
      </View>
      {mine ? <Bead n={mine.rank ?? undefined} category={place.category} size={BEAD.row} /> : null}
    </>
  );
}

interface TicketShapeProps {
  width: number;
  minHeight: number;
  top: ReactNode;
  bottom: ReactNode;
  topStyle?: StyleProp<AnimatedStyle<ViewStyle>>;
  gripStyle?: StyleProp<AnimatedStyle<ViewStyle>>;
  skeleton?: boolean;
}

/**
 * The ticket in two pieces that meet at the perforation, so the top can
 * leave while the stub stays. Each piece clips its own half of the notches.
 */
function TicketShape({ width, minHeight, top, bottom, topStyle, gripStyle, skeleton }: TicketShapeProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const fill = skeleton ? s.sunk : null;
  return (
    <View style={{ width, minHeight }}>
      <Animated.View style={[s.piece, s.topPiece, fill, topStyle]}>
        <View style={s.top}>{top}</View>
        <View style={s.half}>
          <View style={[s.notch, s.notchLeft, { top: 0 }]} />
          <View style={[s.notch, s.notchRight, { top: 0 }]} />
        </View>
      </Animated.View>
      <View style={[s.piece, s.bottomPiece, fill]}>
        <View style={s.half}>
          <View style={[s.notch, s.notchLeft, { top: -NOTCH / 2 }]} />
          <View style={[s.notch, s.notchRight, { top: -NOTCH / 2 }]} />
          <Dashes color={colors.threadFriend} />
          {/* While held, the perforation darkens to ink: this is where it will give. */}
          {gripStyle ? <Animated.View style={[StyleSheet.absoluteFill, gripStyle]}><Dashes color={colors.ink} /></Animated.View> : null}
        </View>
        <View style={s.bottom}>{bottom}</View>
      </View>
    </View>
  );
}

/** SVG dashes: RN's dashed borders are unreliable on a single edge on iOS. */
function Dashes({ color }: { color: string }) {
  const s = useStyles();
  return (
    <View style={s.dash} pointerEvents="none">
      <Svg width="100%" height={DASH_H} accessible={false}>
        <Line x1="0" y1={DASH_H / 2} x2="100%" y2={DASH_H / 2} stroke={color}
          strokeWidth={1} strokeDasharray="4 4" strokeLinecap="round" />
      </Svg>
    </View>
  );
}

/** Loading placeholder with the ticket's exact shape, so sections don't jump. */
export function PlaceStampSkeleton({ width, minHeight }: { width: number; minHeight: number }) {
  const s = useStyles();
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants">
      <TicketShape width={width} minHeight={minHeight} skeleton
        top={(
          <>
            <View style={[s.bar, { width: MARK, height: MARK, borderRadius: MARK / 2 }]} />
            <View style={[s.bar, { width: '80%', height: SPACE.xl }]} />
            <View style={[s.bar, { width: '45%', height: SPACE.md }]} />
          </>
        )}
        bottom={<View style={[s.bar, { width: '55%', height: SPACE.xl }]} />} />
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    piece: { backgroundColor: c.surface, overflow: 'hidden', borderColor: c.hairline, borderWidth: StyleSheet.hairlineWidth },
    // The top tears away from its bottom edge, so it leans about that edge.
    topPiece: { flexGrow: 1, borderBottomWidth: 0, borderTopLeftRadius: RADIUS.lg, borderTopRightRadius: RADIUS.lg, transformOrigin: '50% 100%' },
    bottomPiece: { borderTopWidth: 0, borderBottomLeftRadius: RADIUS.lg, borderBottomRightRadius: RADIUS.lg },
    sunk: { backgroundColor: c.surfaceSunk },
    // Content-sized; any spare height (to match a neighbour) goes above the name.
    top: { flexGrow: 1, padding: SPACE.md, paddingBottom: SPACE.sm, gap: SPACE.xs, justifyContent: 'flex-end' },
    bottom: {
      flexDirection: 'row', alignItems: 'center', gap: SPACE.sm,
      paddingHorizontal: SPACE.md, paddingTop: SPACE.sm, paddingBottom: SPACE.md,
    },
    flex: { flex: 1 },
    half: { height: NOTCH / 2 },
    dash: { position: 'absolute', left: NOTCH / 2 + SPACE.xs, right: NOTCH / 2 + SPACE.xs, top: 0 },
    notch: {
      position: 'absolute', width: NOTCH, height: NOTCH, borderRadius: NOTCH / 2,
      backgroundColor: c.bg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline,
    },
    notchLeft: { left: -NOTCH / 2 },
    notchRight: { right: -NOTCH / 2 },
    bar: { borderRadius: RADIUS.sm, backgroundColor: c.hairline },
  }),
);
