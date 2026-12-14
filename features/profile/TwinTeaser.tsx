import { StyleSheet } from 'react-native';
import { CATEGORY_META } from '../../lib/categories';
import { PressableScale, Text } from '../../design/primitives';
import { makeStyles, useTheme } from '../../design/theme';
import { GUTTER, SPACE } from '../../design/tokens';
import { TwinBraid } from '../social/TwinBraid';
import { MATCH_LABEL, type Twin } from '../social/twinsModel';

/** Your closest taste twin: their knot, the braid, the match (docs/design-language.md §8). */
export function TwinTeaser({ twin, onPress }: { twin: Twin; onPress: () => void }) {
  const s = useStyles();
  const { colors } = useTheme();
  const meta = CATEGORY_META[twin.category];
  return (
    <PressableScale onPress={onPress} style={s.block}
      accessibilityLabel={`Closest taste twin: @${twin.username} in ${meta.plural}, ${MATCH_LABEL[twin.match.label]}, ${twin.match.overlap} places you both ranked`}
      accessibilityHint="Opens taste twins">
      <TwinBraid twin={twin} background={colors.bg} />
      <Text variant="caption" tone="tertiary">{meta.short}</Text>
    </PressableScale>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    block: { paddingHorizontal: GUTTER, gap: SPACE.xs },
  }),
);
