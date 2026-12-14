import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { makeStyles } from '../../design/theme';
import { GUTTER, HIT, SPACE } from '../../design/tokens';
import { PressableScale, Text } from '../../design/primitives';

/** An error that would otherwise look empty (docs/design-language.md §9). */
export function LoadError({ onRetry, style }: { onRetry: () => void; style?: StyleProp<ViewStyle> }) {
  const s = useStyles();
  return (
    <View style={[s.row, style]}>
      <Text variant="callout" tone="secondary">Couldn’t load this.</Text>
      <PressableScale onPress={onRetry} style={s.action} accessibilityRole="button" accessibilityLabel="Try again">
        <Text variant="label">Try again</Text>
      </PressableScale>
    </View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, paddingHorizontal: GUTTER },
    action: { minHeight: HIT, justifyContent: 'center' },
  }),
);
