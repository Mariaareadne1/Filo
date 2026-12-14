import { useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Knot } from '../../design/Thread';
import { PressableScale, Text } from '../../design/primitives';
import { makeStyles, useTheme } from '../../design/theme';
import { HIT, KNOT, SPACE } from '../../design/tokens';
import { braidGeometry, matchPercent, MATCH_LABEL, type Twin } from './twinsModel';

const HEIGHT = 44;

interface TwinBraidProps {
  twin: Twin;
  /** Available width; the braid grows with overlap up to this. */
  maxWidth?: number;
  /** Let each twist be tapped to name the place it stands for. */
  interactive?: boolean;
  /** Colour behind the braid, used to cut the "under" gaps. Defaults to the card surface. */
  background?: string;
}

/**
 * The braid as one object (research §3 #17): your red strand and their grey
 * strand twisted together, one twist per place you both ranked. More overlap
 * makes it longer and a little thicker; the percentage is secondary text.
 * Alternate twists go over and under, so it reads as woven, not overlaid.
 */
export function TwinBraid({ twin, maxWidth, interactive = false, background }: TwinBraidProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const geo = braidGeometry(twin.match.overlap, maxWidth);
  const [picked, setPicked] = useState<number | null>(null);
  const seg = geo.twists > 0 ? geo.width / geo.twists : geo.width;
  const name = picked != null ? twin.shared[picked]?.name : undefined;

  const pick = (i: number) => {
    const next = picked === i ? null : i;
    setPicked(next);
    const place = next != null ? twin.shared[next]?.name : undefined;
    if (place) AccessibilityInfo.announceForAccessibility(place);
  };

  return (
    <View style={s.block}>
      <View style={s.who}>
        <Knot name={twin.username || '?'} size={KNOT.strip} />
        <Text variant="bodyStrong" numberOfLines={1} style={s.handle}>@{twin.username}</Text>
      </View>
      <View style={{ width: geo.width, height: HEIGHT }}>
        <BraidStrands twists={geo.twists} width={geo.width} strand={geo.strand} mine={colors.thread} theirs={colors.threadFriend} gap={background ?? colors.surface} />
        {interactive ? (
          <View style={s.hits}>
            {Array.from({ length: geo.twists }, (_, i) => (
              <PressableScale key={i} style={[s.hit, { width: seg }]} pressedScale={1} onPress={() => pick(i)}
                accessibilityRole="button" accessibilityState={{ selected: picked === i }}
                accessibilityLabel={twin.shared[i]?.name ? `Shared place ${i + 1}: ${twin.shared[i].name}` : `Shared place ${i + 1}`}>
                <View />
              </PressableScale>
            ))}
          </View>
        ) : null}
      </View>
      <Text variant="caption" tone="secondary">
        {name ? `${name} · ` : ''}{matchPercent(twin.match)}% · {MATCH_LABEL[twin.match.label]} · {twin.match.overlap} shared{geo.hidden > 0 ? ` (+${geo.hidden} not drawn)` : ''}
      </Text>
    </View>
  );
}

interface StrandsProps { twists: number; width: number; strand: number; mine: string; theirs: string; gap: string }

/** Two strands, phase-opposed, crossing at the middle of every segment. */
function BraidStrands({ twists, width, strand, mine, theirs, gap }: StrandsProps) {
  const n = Math.max(1, twists);
  const seg = width / n;
  const mid = HEIGHT / 2;
  const amp = HEIGHT * 0.32;
  const y = (x: number, sign: number) => mid + sign * amp * Math.cos((Math.PI * x) / seg);
  const path = (sign: number, from = 0, to = width) => {
    const steps = Math.max(8, Math.round(((to - from) / width) * 24 * n));
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const x = from + ((to - from) * i) / steps;
      d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y(x, sign).toFixed(1)} `;
    }
    return d;
  };
  // Their strand passes over yours at every other crossing.
  const overs = Array.from({ length: n }, (_, i) => i).filter((i) => i % 2 === 1);
  const half = seg * 0.22;
  const line = { fill: 'none', strokeLinecap: 'round' as const };
  return (
    <Svg width={width} height={HEIGHT} accessible={false}>
      <Path d={path(-1)} stroke={theirs} strokeWidth={strand} {...line} />
      <Path d={path(1)} stroke={mine} strokeWidth={strand} {...line} />
      {twists > 0 ? overs.map((i) => {
        const cx = (i + 0.5) * seg;
        const d = path(-1, cx - half, cx + half);
        return [
          <Path key={`g${i}`} d={d} stroke={gap} strokeWidth={strand + 3} {...line} />,
          <Path key={`t${i}`} d={d} stroke={theirs} strokeWidth={strand} {...line} />,
        ];
      }) : null}
    </Svg>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    block: { gap: SPACE.sm },
    who: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
    handle: { flexShrink: 1 },
    hits: { ...StyleSheet.absoluteFillObject, flexDirection: 'row' },
    hit: { height: HEIGHT, minHeight: HIT },
  }),
);
