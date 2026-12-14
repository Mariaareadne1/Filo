import { useMemo, useRef, useState } from 'react';
import { LayoutChangeEvent, PanResponder, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { Text } from '../../design/primitives';
import { makeStyles, useTheme } from '../../design/theme';
import { BEAD, HIT, SPACE, THREAD_WIDTH } from '../../design/tokens';
import { MONTH_NAMES, SPOOL_STOPS, TOP_FIVE_STOP, stopAt, woundAt } from './spoolModel';

const HEIGHT = 180;
const FLANGE_W = 6;
const SPOOL_W = 96;
const CORE_R = 14;
const WRAP_STEP = 4.5;
const BEADS_PER_WRAP = 5;
const BEAD_R = BEAD.dot / 2 - 1;
const MONTHS = 12;

interface SpoolProps {
  /** Places per month, January first (from groupByMonth). */
  counts: number[];
  /** Current scrubber stop (see spoolModel). */
  stop: number;
  width: number;
}

/**
 * Your year wound on a spool (research §3 #5). Each month is one wrap of
 * red thread with a bead per place saved; unwinding pays the thread out to
 * the right with that month's beads on the free end. Everything is yours,
 * so it is red on ink; the drawing follows the scrubber, it never plays on
 * its own, so Reduce Motion has nothing to remove.
 */
export function Spool({ counts, stop, width }: SpoolProps) {
  const { colors } = useTheme();
  const wound = woundAt(stop);
  const left = SPACE.lg;
  const right = left + SPOOL_W;
  const cy = HEIGHT / 2;
  const radius = CORE_R + wound * WRAP_STEP;
  const red = colors.thread;

  // One wrap per wound month: a band of thread above and below the core, so
  // the wound mass grows outward month by month, December outermost. The
  // month's beads sit on its top band.
  const wraps = useMemo(() => Array.from({ length: wound }, (_, k) => {
    const r = CORE_R + (k + 1) * WRAP_STEP;
    const x0 = left + FLANGE_W;
    const x1 = right - FLANGE_W;
    const top = cy - r;
    // The months still wound are the ones not yet unwound: the last `wound` of the year.
    const beads = Math.min(BEADS_PER_WRAP, counts[MONTHS - wound + k] ?? 0);
    const dots = Array.from({ length: beads }, (_, b) => ({ x: x0 + ((x1 - x0) * (b + 1)) / (beads + 1), y: top }));
    return { k, d: `M${x0} ${top.toFixed(1)} H${x1} M${x0} ${(cy + r).toFixed(1)} H${x1}`, dots };
  }), [wound, counts, cy, left, right]);

  // The free end: from the top of the wound thread out to the right edge.
  const month = stop >= 1 && stop <= 12 ? stop - 1 : null;
  const tailBeads = month != null ? Math.min(8, counts[month] ?? 0) : 0;
  const startY = cy - radius;
  const endX = width - SPACE.lg;
  const endY = cy + HEIGHT * 0.22;
  const tail = stop === 0 ? null : `M${right - FLANGE_W} ${startY.toFixed(1)} C${right + 40} ${startY.toFixed(1)} ${endX - 60} ${endY} ${endX} ${endY}`;
  const tailDots = Array.from({ length: tailBeads }, (_, i) => {
    const t = (i + 1) / (tailBeads + 1);
    // Points on the cubic, close enough for beads on a slack thread.
    const x = right + (endX - right) * t;
    const y = startY + (endY - startY) * (3 * t * t - 2 * t * t * t);
    return { x, y };
  });

  return (
    <Svg width={width} height={HEIGHT} accessible={false}>
      {/* Spool body: two ink flanges and a core. */}
      <Rect x={left} y={SPACE.sm} width={FLANGE_W} height={HEIGHT - SPACE.sm * 2} rx={FLANGE_W / 2} fill={colors.ink} />
      <Rect x={right - FLANGE_W} y={SPACE.sm} width={FLANGE_W} height={HEIGHT - SPACE.sm * 2} rx={FLANGE_W / 2} fill={colors.ink} />
      <Rect x={left + FLANGE_W} y={cy - CORE_R} width={SPOOL_W - FLANGE_W * 2} height={CORE_R * 2} fill={colors.surfaceSunk} />
      {wraps.map((w) => (
        <Path key={w.k} d={w.d} stroke={red} strokeWidth={THREAD_WIDTH} strokeLinecap="round" />
      ))}
      {wraps.flatMap((w) => w.dots.map((p, i) => <Circle key={`${w.k}-${i}`} cx={p.x} cy={p.y} r={BEAD_R} fill={red} />))}
      {tail ? <Path d={tail} stroke={red} strokeWidth={THREAD_WIDTH} fill="none" strokeLinecap="round" /> : null}
      {tailDots.map((p, i) => <Circle key={`t${i}`} cx={p.x} cy={p.y} r={BEAD.dot / 2} fill={red} />)}
      {stop === 0 ? <Line x1={right - FLANGE_W} y1={startY} x2={right + SPACE.md} y2={startY + SPACE.sm} stroke={red} strokeWidth={THREAD_WIDTH} strokeLinecap="round" /> : null}
    </Svg>
  );
}

interface ScrubberProps {
  stop: number;
  onChange: (stop: number) => void;
}

/** Drag along the track to unwind month by month. VoiceOver adjusts it with swipe up / down. */
export function SpoolScrubber({ stop, onChange }: ScrubberProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const [w, setW] = useState(1);
  const width = useRef(1);
  const last = useRef(stop);
  last.current = stop;
  const change = useRef(onChange);
  change.current = onChange;

  const set = (x: number) => {
    const next = stopAt((x / width.current) * (SPOOL_STOPS - 1));
    if (next !== last.current) change.current(next);
  };
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => set(e.nativeEvent.locationX),
    onPanResponderMove: (e) => set(e.nativeEvent.locationX),
  })).current;

  const onLayout = (e: LayoutChangeEvent) => { width.current = e.nativeEvent.layout.width || 1; setW(width.current); };
  const x = (stop / (SPOOL_STOPS - 1)) * w;
  const label = stop === 0 ? 'Wound' : stop === TOP_FIVE_STOP ? 'Your top five' : MONTH_NAMES[stop - 1];

  return (
    <View
      style={s.track}
      onLayout={onLayout}
      {...pan.panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Unwind your year"
      accessibilityValue={{ text: label }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const next = stopAt(stop + (e.nativeEvent.actionName === 'increment' ? 1 : -1));
        if (next !== stop) onChange(next);
      }}
    >
      <View style={[s.rule, { backgroundColor: colors.hairline }]} />
      <View style={[s.paid, { width: x, backgroundColor: colors.thread }]} />
      <View style={[s.knob, { left: x - BEAD.row / 2, backgroundColor: colors.thread }]} />
      <View style={s.ends} pointerEvents="none">
        <Text variant="caption" tone="tertiary">Jan</Text>
        <Text variant="caption" tone="tertiary">Dec</Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    track: { height: HIT + SPACE.lg, justifyContent: 'center' },
    rule: { position: 'absolute', left: 0, right: 0, top: HIT / 2, height: THREAD_WIDTH, borderRadius: 1 },
    paid: { position: 'absolute', left: 0, top: HIT / 2, height: THREAD_WIDTH, borderRadius: 1 },
    knob: { position: 'absolute', top: HIT / 2 - BEAD.row / 2 + 1, width: BEAD.row, height: BEAD.row, borderRadius: BEAD.row / 2 },
    ends: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', justifyContent: 'space-between' },
  }),
);
