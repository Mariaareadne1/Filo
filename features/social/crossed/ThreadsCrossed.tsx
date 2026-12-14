import { StyleSheet, View } from 'react-native';
import type { ThreadsCrossing } from '../../../lib/api/threads';
import { CategoryMark } from '../../../design/CategoryMark';
import { PressableScale, Text } from '../../../design/primitives';
import { KnotStrip } from '../../../design/Thread';
import { makeStyles, useTheme } from '../../../design/theme';
import { RADIUS, SPACE } from '../../../design/tokens';
import { threadsCrossedLine } from './threadsCrossedLine';

export { threadsCrossedLine };

interface Props {
  crossing: ThreadsCrossing;
  /** Usually opens the place. Without it the card is static. */
  onPress?: () => void;
}

/**
 * "Your threads crossed" (docs/research-intentional-design.md §4): two
 * people you follow, who don't follow each other, both keep the same place
 * in their top three. Friends are grey knots; nothing here is yours, so no red.
 * Presentational only: pass a row from useThreadsCrossed().
 */
export function ThreadsCrossed({ crossing, onPress }: Props) {
  const s = useStyles();
  const { colors } = useTheme();
  const line = threadsCrossedLine(crossing);
  const label = `Threads crossed. ${line}.`;
  const body = (
    <>
      <View style={s.kicker}>
        <CategoryMark category={crossing.category} size={14} color={colors.inkSecondary} />
        <Text variant="label" tone="secondary">Threads crossed</Text>
      </View>
      <KnotStrip names={[crossing.a.username, crossing.b.username]} label="Ranked near the top by" />
      <Text variant="callout">{line}</Text>
    </>
  );
  if (!onPress) {
    return <View style={s.card} accessible accessibilityLabel={label}>{body}</View>;
  }
  return (
    <PressableScale style={s.card} pressedScale={0.99} onPress={onPress} accessibilityLabel={label}>
      {body}
    </PressableScale>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    card: {
      gap: SPACE.sm, padding: SPACE.md, borderRadius: RADIUS.md, backgroundColor: c.surface,
      borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline,
    },
    kicker: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs },
  }),
);
