import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import Svg, { Circle, Polygon, Polyline, Text as SvgText } from 'react-native-svg';
import type { DiscoveryResult } from '../../lib/api/discovery';
import { CategoryMark } from '../../design/CategoryMark';
import { Text } from '../../design/primitives';
import { Bead, KnotStrip } from '../../design/Thread';
import { makeStyles, useTheme } from '../../design/theme';
import { BEAD, MOTION, RADIUS, SPACE } from '../../design/tokens';
import { cardPeople } from './cardPeople';
import { postmarkDate, type StampState } from './stampState';
import type { MyMark } from './useMyMarks';

/** Height of the torn paper's teeth, and their spacing. */
const TOOTH = 5;
const TOOTH_STEP = 7;
const POSTMARK = 68;
/** A hand-struck postmark never lands square. */
const POSTMARK_TILT = '-14deg';
const NAME_MARK = 14;

interface StampStubProps {
  place: DiscoveryResult;
  width: number;
  /** The slot keeps the whole stamp's height, so the carousel doesn't jump. */
  minHeight: number;
  state: Exclude<StampState, { kind: 'whole' }>;
  mine?: MyMark | null;
}

/**
 * What a stamp leaves once torn off (Want to go): the lower stub, with a
 * ragged top edge, still carrying the place's name and who saved it. Once
 * you've been, a red postmark with the date cancels it: red because the
 * visit is yours (docs/design-language.md §1).
 */
export function StampStub({ place, width, minHeight, state, mine }: StampStubProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const people = cardPeople(place);
  const cancelled = state.kind === 'cancelled';
  return (
    <View style={[s.slot, { width, minHeight }]}>
      <Animated.View entering={FadeIn.duration(MOTION.fadeMs).reduceMotion(ReduceMotion.Never)}>
        <TornEdge width={width} />
        <View style={s.stub}>
          <View style={[s.nameRow, cancelled && s.clearPostmark]}>
            <CategoryMark category={place.category} size={NAME_MARK} color={colors.ink} />
            <Text variant="heading" numberOfLines={1} style={s.flex}>{place.name}</Text>
          </View>
          <View style={s.peopleRow}>
            <View style={s.flex}>
              {people.names.length > 0 ? (
                <KnotStrip names={people.names} total={people.total} caption={people.note ?? undefined} />
              ) : (
                <Text variant="caption" tone="secondary" numberOfLines={1}>
                  {place.neighborhood ?? people.note ?? ''}
                </Text>
              )}
            </View>
            <Bead n={mine?.rank ?? undefined} category={place.category} size={BEAD.row} />
          </View>
        </View>
        {state.kind === 'cancelled' ? (
          <View style={s.postmark} pointerEvents="none">
            <Postmark iso={state.visitedOn} />
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}

/** The stub's top edge: paper teeth where the perforation gave. */
function TornEdge({ width }: { width: number }) {
  const { colors } = useTheme();
  const teeth: string[] = [];
  for (let x = 0, up = true; x <= width + TOOTH_STEP; x += TOOTH_STEP / 2, up = !up) {
    teeth.push(`${Math.min(x, width).toFixed(1)},${up ? 0 : TOOTH}`);
  }
  const edge = teeth.join(' ');
  return (
    <Svg width={width} height={TOOTH} accessible={false} style={{ marginBottom: -StyleSheet.hairlineWidth }}>
      <Polygon points={`0,${TOOTH} ${edge} ${width},${TOOTH}`} fill={colors.surface} />
      <Polyline points={edge} fill="none" stroke={colors.hairline} strokeWidth={StyleSheet.hairlineWidth * 2} />
    </Svg>
  );
}

/** A circular cancellation in red ink: two rings, the date set inside. */
export function Postmark({ iso }: { iso: string | null }) {
  const { colors } = useTheme();
  const date = postmarkDate(iso);
  const c = POSTMARK / 2;
  const ink = { fill: colors.thread, fontWeight: '600' as const, textAnchor: 'middle' as const };
  return (
    <Svg width={POSTMARK} height={POSTMARK} accessible={false} style={{ transform: [{ rotate: POSTMARK_TILT }] }} opacity={0.9}>
      <Circle cx={c} cy={c} r={c - 2} stroke={colors.thread} strokeWidth={1.75} fill="none" />
      <Circle cx={c} cy={c} r={c - 8} stroke={colors.thread} strokeWidth={0.75} fill="none" />
      {date ? (
        <>
          <SvgText x={c} y={c - 1} fontSize={11} {...ink}>{date.dayMonth}</SvgText>
          <SvgText x={c} y={c + 11} fontSize={9} {...ink}>{date.year}</SvgText>
        </>
      ) : (
        <SvgText x={c} y={c + 4} fontSize={11} {...ink}>BEEN</SvgText>
      )}
    </Svg>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    slot: { justifyContent: 'flex-end' },
    stub: {
      backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderTopWidth: 0, borderColor: c.hairline,
      borderBottomLeftRadius: RADIUS.lg, borderBottomRightRadius: RADIUS.lg,
      paddingHorizontal: SPACE.md, paddingTop: SPACE.sm, paddingBottom: SPACE.md, gap: SPACE.sm,
    },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs },
    clearPostmark: { paddingRight: POSTMARK * 0.6 },
    peopleRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
    flex: { flex: 1 },
    postmark: { position: 'absolute', right: SPACE.xs, top: -POSTMARK * 0.45 },
  }),
);
