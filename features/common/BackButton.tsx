import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Icon, PressableScale, Text } from '../../design/primitives';
import { useTheme } from '../../design/theme';
import { HIT, SPACE } from '../../design/tokens';

export const BACK_LABEL = 'Back';

interface BackButtonProps {
  /** Custom back behavior; defaults to router.back() or `fallback`. */
  onPress?: () => void;
  /** Where to go when there's no history (deep link, cold start). */
  fallback?: Href;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * The one text back button for screens without a native header:
 * chevron + "Back", 44pt tall, with hitSlop so the narrow label is easy to hit.
 */
export function BackButton({ onPress, fallback, accessibilityHint, style, testID }: BackButtonProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const goBack = () => {
    if (onPress) { onPress(); return; }
    if (router.canGoBack() || !fallback) { router.back(); return; }
    router.navigate(fallback);
  };
  return (
    <PressableScale
      onPress={goBack}
      hitSlop={SPACE.sm}
      accessibilityRole="button"
      accessibilityLabel={BACK_LABEL}
      accessibilityHint={accessibilityHint}
      testID={testID}
      style={[styles.back, style]}
    >
      <Icon name="chevron.left" fallback="‹" size={18} color={colors.ink} />
      <Text variant="bodyStrong">{BACK_LABEL}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, minHeight: HIT, alignSelf: 'flex-start' },
});
