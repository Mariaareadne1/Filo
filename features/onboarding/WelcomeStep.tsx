import { useState } from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { useSession } from '../../lib/session';
import { toUserMessage } from '../../lib/errors';
import { Button } from '../../design/controls';
import { Icon, Text } from '../../design/primitives';
import { makeStyles, useTheme } from '../../design/theme';
import { OriginKnot } from './OriginKnot';
import { KNOT, RADIUS, SPACE } from '../../design/tokens';

const PRINCIPLES = [
  { symbol: 'mappin.and.ellipse', fallback: '◉', text: 'Save places you love, and places you want to try.' },
  { symbol: 'list.number', fallback: '#', text: 'Rank them against each other. No stars, no scores.' },
  { symbol: 'person.2', fallback: '◎', text: "See the map your friends would draw, with no ads or sponsored spots." },
];

/** Step 1/3: what Filo is, and an explicit privacy choice before any pin exists. */
export function WelcomeStep() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userId } = useSession();
  const [isPrivate, setPrivate] = useState(false);
  const [busy, setBusy] = useState(false);

  const next = async () => {
    if (!userId) return;
    setBusy(true);
    const { error } = await supabase.from('users').update({ is_private: isPrivate }).eq('id', userId);
    setBusy(false);
    if (error) {
      Alert.alert("Couldn't save your privacy setting", toUserMessage(error));
      return;
    }
    router.push('/onboarding/first-pin');
  };

  return (
    <View style={[s.root, { paddingTop: insets.top + SPACE.xxxl, paddingBottom: insets.bottom + SPACE.lg }]}>
      <OriginKnot />
      <Text variant="caption" tone="secondary" >Step 1 of 3</Text>
      <Text variant="hero" accessibilityRole="header">
        The map your friends would draw.
      </Text>

      <View style={s.list}>
        {PRINCIPLES.map((p) => (
          <View key={p.text} style={s.item}>
            <View style={s.icon}><Icon name={p.symbol} fallback={p.fallback} size={18} color={colors.ink} /></View>
            <Text variant="body" style={s.itemText}>{p.text}</Text>
          </View>
        ))}
      </View>

      <View style={s.privacy}>
        <View style={s.privacyText}>
          <Text variant="bodyStrong">Private account</Text>
          <Text variant="callout" tone="secondary">
            {isPrivate
              ? 'Only people you approve see your places and rankings.'
              : 'Anyone at Columbia & Barnard can see your places. You can change this later.'}
          </Text>
        </View>
        <Switch value={isPrivate} onValueChange={setPrivate} trackColor={{ true: colors.ink }} thumbColor={isPrivate ? colors.surface : undefined}
          accessibilityLabel="Private account" testID="onboarding-private" />
      </View>

      <View style={{ flex: 1 }} />
      <Button label="Start my map" onPress={next} busy={busy} testID="onboarding-next" />
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg, paddingHorizontal: SPACE.xl, gap: SPACE.lg },
    list: { gap: SPACE.lg, marginTop: SPACE.lg },
    item: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
    icon: { width: KNOT.row, height: KNOT.row, borderRadius: KNOT.row / 2, backgroundColor: c.surfaceSunk, alignItems: 'center', justifyContent: 'center' },
    itemText: { flex: 1 },
    privacyText: { flex: 1, gap: SPACE.xxs },
    privacy: {
      marginTop: SPACE.lg, flexDirection: 'row', alignItems: 'center', gap: SPACE.md, padding: SPACE.lg,
      backgroundColor: c.surface, borderRadius: RADIUS.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline,
    },
  }),
);
