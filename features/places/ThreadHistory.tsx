import { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { useRankHistory } from '../../lib/hooks';
import type { Category } from '../../lib/categories';
import { Text } from '../../design/primitives';
import { Bead } from '../../design/Thread';
import { makeStyles, useTheme } from '../../design/theme';
import { BEAD, SPACE, THREAD_WIDTH } from '../../design/tokens';
import { beadHeights, buildThreadHistory, describeThreadHistory, type HistoryBead } from './threadHistoryModel';

interface Props {
  userId: string;
  placeId: string;
  /** Your live rank of the place. */
  rank: { category: Category; position: number; total: number };
}

/**
 * "Thread history" on a place you ranked (§3 #16): your rank over time as
 * red beads on your thread, kinked where it moved. Hidden until there is a
 * move to show, and silent on error (it's a detail, not the page).
 */
export function ThreadHistory({ userId, placeId, rank }: Props) {
  const s = useStyles();
  const history = useRankHistory(userId, placeId, rank.category);
  const beads = useMemo(
    () => buildThreadHistory(history.data ?? [], { position: rank.position, total: rank.total }),
    [history.data, rank.position, rank.total],
  );
  if (beads.length < 2) return null;
  return (
    <View style={s.section}>
      <Text variant="label" tone="secondary" accessibilityRole="header">Thread history</Text>
      <HistoryStrip beads={beads} />
    </View>
  );
}

const BEAD_SIZE = BEAD.row;
/** Vertical room for the kinks between the best and worst rank shown. */
const RISE = 28;
const STRIP_HEIGHT = RISE + BEAD_SIZE;

function HistoryStrip({ beads }: { beads: HistoryBead[] }) {
  const s = useStyles();
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const heights = beadHeights(beads);
  const step = beads.length > 1 ? (width - BEAD_SIZE) / (beads.length - 1) : 0;
  const points = beads.map((_, i) => ({
    x: BEAD_SIZE / 2 + i * step,
    y: BEAD_SIZE / 2 + heights[i] * RISE,
  }));

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={describeThreadHistory(beads)}>
      <View style={s.strip} onLayout={onLayout}>
        {width > 0 ? (
          <>
            <Svg width={width} height={STRIP_HEIGHT} style={StyleSheet.absoluteFill} accessible={false}>
              <Polyline
                points={points.map((p) => `${p.x},${p.y}`).join(' ')}
                stroke={colors.thread}
                strokeWidth={THREAD_WIDTH}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </Svg>
            {beads.map((b, i) => (
              <View key={`${b.at ?? 'now'}-${i}`} style={[s.bead, { left: points[i].x - BEAD_SIZE / 2, top: points[i].y - BEAD_SIZE / 2 }]}>
                <Bead n={b.position} size={BEAD_SIZE} />
              </View>
            ))}
          </>
        ) : null}
      </View>
      {width > 0 ? (
        <View style={s.labels}>
          {beads.map((b, i) => (
            <Text key={`${b.at ?? 'now'}-${i}`} variant="caption" tone="tertiary" numberOfLines={1}
              style={[s.label, labelPlacement(i, beads.length, points[i].x, width)]}>
              {b.label}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const LABEL_WIDTH = 56;

/** Centred under its bead; the end labels align to the strip's edges so they never clip. */
function labelPlacement(i: number, count: number, x: number, width: number) {
  if (i === 0) return { left: 0, textAlign: 'left' as const };
  if (i === count - 1) return { left: width - LABEL_WIDTH, textAlign: 'right' as const };
  return { left: x - LABEL_WIDTH / 2, textAlign: 'center' as const };
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    section: { marginTop: SPACE.lg, gap: SPACE.sm },
    strip: { height: STRIP_HEIGHT },
    bead: { position: 'absolute' },
    labels: { height: 18, marginTop: SPACE.xs },
    label: { position: 'absolute', width: LABEL_WIDTH, textAlign: 'center' },
  }),
);
