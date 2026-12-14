import { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { CategoryMark } from './CategoryMark';
import { Text } from './primitives';
import { makeStyles, useTheme } from './theme';
import { BEAD, KNOT, SPACE, THREAD_WIDTH } from './tokens';
import type { Category } from '../lib/categories';

/**
 * Filo's vocabulary (docs/design-language.md §2):
 *   bead   = a place     (yours: filled red; a friend's: white, grey ring)
 *   knot   = a person    (you: red ring; a friend: grey ring)
 *   thread = a relation  (yours red, friends grey)
 * Red only ever means "yours".
 */

export type ThreadTone = 'mine' | 'friend';

function useToneColor(tone: ThreadTone) {
  const { colors } = useTheme();
  return tone === 'mine' ? colors.thread : colors.threadFriend;
}

// ─── ThreadRow ─────────────────────────────────────────────────────────
interface ThreadRowProps {
  /** The knot on the string: a Bead, a Knot, anything round. */
  knot: ReactNode;
  /** Width of the column the knot sits in; the string runs down its centre. */
  railWidth?: number;
  isFirst: boolean;
  isLast: boolean;
  tone?: ThreadTone;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** A list row tied onto a vertical string. Rows must sit flush for the string to stay unbroken. */
export function ThreadRow({ knot, railWidth = 32, isFirst, isLast, tone = 'mine', children, style }: ThreadRowProps) {
  const s = useStyles();
  const line = useToneColor(tone);
  const left = (railWidth - THREAD_WIDTH) / 2;
  return (
    <View style={[s.row, style]}>
      <View style={[s.rail, { width: railWidth }]}>
        {isFirst ? null : <View style={[s.line, s.lineTop, { left, backgroundColor: line }]} />}
        {isLast ? null : <View style={[s.line, s.lineBottom, { left, backgroundColor: line }]} />}
        {knot}
      </View>
      <View style={s.content}>{children}</View>
    </View>
  );
}

// ─── Bead (a place) ───────────────────────────────────────────────────
interface BeadProps {
  /** Rank number; omit for an unranked place (shows the category mark instead). */
  n?: number;
  category?: Category;
  tone?: ThreadTone;
  size?: number;
}

export function Bead({ n, category, tone = 'mine', size = BEAD.list }: BeadProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const mine = tone === 'mine';
  const fg = mine ? colors.onThread : colors.ink;
  const small = size < 26;
  return (
    <View style={[s.bead, { width: size, height: size, borderRadius: size / 2 },
      mine ? { backgroundColor: colors.thread, borderColor: colors.thread } : { backgroundColor: colors.surface, borderColor: colors.threadFriend }]}>
      {n != null ? (
        <Text variant="rankBead" style={{ color: fg, fontSize: small ? 11 : size >= BEAD.hero ? 18 : 13, lineHeight: small ? 13 : size >= BEAD.hero ? 22 : 16 }}>{n}</Text>
      ) : category ? (
        <CategoryMark category={category} size={Math.round(size * 0.55)} color={fg} />
      ) : null}
    </View>
  );
}

// ─── Knot (a person) ──────────────────────────────────────────────────
interface KnotProps {
  name: string;
  /** True only for the signed-in user. */
  mine?: boolean;
  size?: number;
}

export function Knot({ name, mine = false, size = KNOT.row }: KnotProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const ring = mine ? colors.thread : colors.threadFriend;
  const stroke = size >= KNOT.profile ? 3 : 2;
  return (
    <View style={[s.knot, { width: size, height: size, borderRadius: size / 2 }]}>
      <KnotLoop size={size} stroke={stroke} color={ring} />
      <Text variant="label" style={{ color: mine ? colors.thread : colors.ink, fontSize: size * 0.4, lineHeight: size * 0.5 }}>
        {name.replace(/^@/, '').slice(0, 1).toUpperCase()}
      </Text>
    </View>
  );
}

/**
 * A knot is drawn as one turn of thread, not a closed circle: the loop
 * overlaps itself at the lower right and a short tail hangs free
 * (docs/design-language.md §2). Repeated on every avatar, so it stays quiet.
 */
function KnotLoop({ size, stroke, color }: { size: number; stroke: number; color: string }) {
  const r = (size - stroke) / 2;
  const c = size / 2;
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return [c + r * Math.cos(a), c + r * Math.sin(a)];
  };
  // From 60° all the way round to 50° (crossing over its own start), then the tail.
  const [x0, y0] = at(60);
  const [x1, y1] = at(50);
  const tail = size * 0.2;
  const d = `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 1 1 ${x1.toFixed(2)} ${y1.toFixed(2)} l${(tail * 0.55).toFixed(2)} ${(tail * 0.85).toFixed(2)}`;
  return (
    <Svg width={size + tail} height={size + tail} style={StyleSheet.absoluteFill} accessible={false} pointerEvents="none">
      <Path d={d} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

/** Back-compat name: a friend's knot. */
export const AvatarKnot = Knot;

// ─── KnotStrip: a short thread with people tied on ─────────────────────
interface KnotStripProps {
  names: string[];
  /** Everyone who saved it, including the names shown. */
  total?: number;
  /** Shown after the knots, e.g. "saved this month". */
  caption?: string;
  /** Screen-reader verb; defaults to "Saved by". */
  label?: string;
}

export function KnotStrip({ names, total, caption, label = 'Saved by' }: KnotStripProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const shown = names.slice(0, 3);
  const extra = Math.max(0, (total ?? names.length) - shown.length);
  return (
    <View style={s.strip} accessible accessibilityLabel={`${label} ${names.join(', ')}${extra ? ` and ${extra} more` : ''}`}>
      <View style={s.stripKnots}>
        <View style={[s.stripLine, { backgroundColor: colors.threadFriend }]} />
        {shown.map((n) => <Knot key={n} name={n} size={KNOT.strip} />)}
      </View>
      <Text variant="caption" tone="secondary" numberOfLines={1} style={s.stripText}>
        {[shown.length === 1 ? `@${shown[0].replace(/^@/, '')}` : null, extra ? `+${extra}` : null, caption].filter(Boolean).join(' · ')}
      </Text>
    </View>
  );
}

// ─── Braid: two people's threads crossing at shared places ─────────────
interface BraidProps {
  /** Places you both ranked: each one is a crossing. */
  crossings: number;
  width?: number;
  height?: number;
}

export function Braid({ crossings, width = 220, height = 40 }: BraidProps) {
  const { colors } = useTheme();
  const n = Math.max(1, Math.min(crossings, 8));
  const mid = height / 2;
  const amp = height * 0.36;
  const wave = (phase: number) => {
    const steps = 48;
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * width;
      const y = mid + amp * Math.sin((i / steps) * n * Math.PI + phase);
      d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    return d;
  };
  const dots = Array.from({ length: n }, (_, i) => ((i + 1) / (n + 1)) * width);
  return (
    <Svg width={width} height={height} accessible={false}>
      <Path d={wave(Math.PI)} stroke={colors.threadFriend} strokeWidth={THREAD_WIDTH} fill="none" strokeLinecap="round" />
      <Path d={wave(0)} stroke={colors.thread} strokeWidth={THREAD_WIDTH} fill="none" strokeLinecap="round" />
      {dots.map((x) => <Circle key={x} cx={x} cy={mid} r={2.5} fill={colors.ink} />)}
    </Svg>
  );
}

// ─── Loose thread: the empty states ────────────────────────────────────
/**
 * Each kind of emptiness gets its own drawing (docs/design-language.md §9):
 *   loose     — your thread, not tied to anything yet (no places)
 *   unknotted — a single end with no knot (no friends)
 *   parallel  — two threads that never cross (no overlap with a friend)
 *   tangle    — a snarl (something went wrong)
 */
export type LooseKind = 'loose' | 'unknotted' | 'parallel' | 'tangle';

interface LooseThreadProps {
  title: string;
  body?: string;
  action?: ReactNode;
  kind?: LooseKind;
  style?: StyleProp<ViewStyle>;
}

/** One drawing, one sentence, at most one action. */
export function LooseThread({ title, body, action, kind = 'loose', style }: LooseThreadProps) {
  const s = useStyles();
  return (
    <View style={[s.loose, style]}>
      <LooseDrawing kind={kind} />
      <Text variant="heading" style={s.looseTitle}>{title}</Text>
      {body ? <Text variant="callout" tone="secondary" style={s.looseBody}>{body}</Text> : null}
      {action ? <View style={s.looseAction}>{action}</View> : null}
    </View>
  );
}

function LooseDrawing({ kind }: { kind: LooseKind }) {
  const { colors } = useTheme();
  const red = colors.thread;
  const grey = colors.threadFriend;
  const line = { strokeWidth: THREAD_WIDTH, fill: 'none', strokeLinecap: 'round' as const };
  const frayed = (x: number, y: number, c: string) => (
    <Path d={`M${x} ${y} l8 -5 M${x} ${y} l9 0 M${x} ${y} l7 5`} stroke={c} strokeWidth={1.25} fill="none" strokeLinecap="round" />
  );
  if (kind === 'unknotted') {
    return (
      <Svg width={120} height={36} accessible={false}>
        <Path d="M4 18 C 34 18, 48 6, 70 14 S 98 26, 104 18" stroke={grey} {...line} />
        {frayed(104, 18, grey)}
      </Svg>
    );
  }
  if (kind === 'parallel') {
    return (
      <Svg width={140} height={40} accessible={false}>
        <Path d="M4 12 C 40 4, 80 20, 136 10" stroke={red} {...line} />
        <Path d="M4 30 C 40 22, 80 38, 136 28" stroke={grey} {...line} />
      </Svg>
    );
  }
  if (kind === 'tangle') {
    return (
      <Svg width={120} height={44} accessible={false}>
        <Path d="M4 30 C 30 30, 40 6, 58 14 C 76 22, 50 38, 44 26 C 38 14, 70 8, 78 22 C 84 32, 96 28, 112 20" stroke={red} {...line} />
        {frayed(112, 20, red)}
      </Svg>
    );
  }
  return (
    <Svg width={120} height={36} accessible={false}>
      <Path d="M4 26 C 30 26, 36 8, 62 12 S 96 30, 104 20" stroke={red} {...line} />
      {frayed(104, 20, red)}
      <Circle cx={4} cy={26} r={4} fill={red} />
    </Svg>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: SPACE.md },
    rail: { alignItems: 'center', justifyContent: 'center' },
    line: { position: 'absolute', width: THREAD_WIDTH, borderRadius: THREAD_WIDTH / 2 },
    lineTop: { top: -1, bottom: '50%' },
    lineBottom: { top: '50%', bottom: -1 },
    content: { flex: 1, paddingVertical: SPACE.xs },
    bead: { alignItems: 'center', justifyContent: 'center', borderWidth: THREAD_WIDTH },
    knot: { alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface, overflow: 'visible' },
    strip: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
    stripKnots: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, paddingLeft: SPACE.md },
    stripLine: { position: 'absolute', left: 0, right: SPACE.md, height: THREAD_WIDTH, borderRadius: 1 },
    stripText: { flexShrink: 1 },
    loose: { alignItems: 'center', paddingVertical: SPACE.xxxl, paddingHorizontal: SPACE.xl, gap: SPACE.sm },
    looseTitle: { textAlign: 'center', marginTop: SPACE.md },
    looseBody: { textAlign: 'center', maxWidth: 300 },
    looseAction: { marginTop: SPACE.md },
  }),
);
