import { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Text } from './primitives';
import { makeStyles, useTheme } from './theme';
import { SPACE } from './tokens';

/**
 * The red thread, Filo's signature: a string running down the left of a list
 * with each item tied on as a knot. Rows draw their own segment above and
 * below the knot, so a list of ThreadRows reads as one continuous string.
 * Rows must sit flush (no gap between them) for the string to stay unbroken.
 */

const LINE = 2;

interface ThreadRowProps {
  /** The knot on the string: a Bead, an avatar, anything round. */
  knot: ReactNode;
  /** Width of the column the knot sits in; the string runs down its centre. */
  railWidth?: number;
  isFirst: boolean;
  isLast: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function ThreadRow({ knot, railWidth = 32, isFirst, isLast, children, style }: ThreadRowProps) {
  const s = useStyles();
  const left = (railWidth - LINE) / 2;
  return (
    <View style={[s.row, style]}>
      <View style={[s.rail, { width: railWidth }]}>
        {isFirst ? null : <View style={[s.line, s.lineTop, { left }]} />}
        {isLast ? null : <View style={[s.line, s.lineBottom, { left }]} />}
        {knot}
      </View>
      <View style={s.content}>{children}</View>
    </View>
  );
}

/** A numbered knot. Strong beads (your top picks) are filled red. */
export function Bead({ n, strong, size = 28 }: { n: number; strong?: boolean; size?: number }) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <View style={[s.bead, { width: size, height: size, borderRadius: size / 2 },
      strong ? { backgroundColor: colors.thread, borderColor: colors.thread } : { backgroundColor: colors.surface, borderColor: colors.thread }]}>
      <Text variant="count" style={{ color: strong ? colors.onThread : colors.thread, fontSize: size >= 26 ? 13 : 11, lineHeight: size >= 26 ? 16 : 13 }}>{n}</Text>
    </View>
  );
}

/** A person as a knot: their initial in a red-ringed circle. */
export function AvatarKnot({ name, size = 36 }: { name: string; size?: number }) {
  const s = useStyles();
  return (
    <View style={[s.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text variant="label" tone="thread" style={{ fontSize: size * 0.4, lineHeight: size * 0.5 }}>{name.slice(0, 1).toUpperCase()}</Text>
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: SPACE.md },
    rail: { alignItems: 'center', justifyContent: 'center' },
    line: { position: 'absolute', width: LINE, backgroundColor: c.thread, borderRadius: LINE / 2 },
    lineTop: { top: -1, bottom: '50%' },
    lineBottom: { top: '50%', bottom: -1 },
    content: { flex: 1, paddingVertical: SPACE.xs },
    bead: { alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
    avatar: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: c.thread, backgroundColor: c.surface },
  }),
);
