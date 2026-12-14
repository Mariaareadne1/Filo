import { ActivityIndicator, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../../lib/session';
import { CATEGORIES, CATEGORY_META } from '../../lib/categories';
import { CategoryMark } from '../../design/CategoryMark';
import { Button } from '../../design/controls';
import { Icon, PressableScale, Text } from '../../design/primitives';
import { LooseThread } from '../../design/Thread';
import { StatusScrim } from '../../design/StatusScrim';
import { makeStyles, useTheme } from '../../design/theme';
import { GUTTER, RADIUS, SPACE } from '../../design/tokens';
import { useDockClearance } from '../../design/Dock';
import { MATCH_LABEL } from './twinsModel';
import { TwinBraid } from './TwinBraid';
import { useTwins } from './useTwins';

const MARK_SIZE = 16;

export function TwinsScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const clearance = useDockClearance();
  const { userId } = useSession();
  const q = useTwins(userId);
  const { width } = useWindowDimensions();
  const braidWidth = width - GUTTER * 2 - SPACE.lg * 2;

  return (
    <View style={{ flex: 1 }}>
    <ScrollView style={s.root} contentContainerStyle={{ paddingTop: insets.top + SPACE.sm, paddingBottom: clearance }}>
      <PressableScale onPress={() => router.back()} style={s.back} accessibilityLabel="Back">
        <Icon name="chevron.left" fallback="‹" size={18} color={colors.ink} />
        <Text variant="bodyStrong">Back</Text>
      </PressableScale>
      <View style={s.head}>
        <Text variant="title" accessibilityRole="header">Taste twins</Text>
        <Text variant="callout" tone="secondary">
          People whose rankings line up with yours, list by list. We compare only places you've both ranked, and won't call it a match on thin evidence.
        </Text>
      </View>
      {q.isLoading ? <ActivityIndicator /> : q.isError ? (
        <LooseThread kind="tangle" title="Couldn't load this." action={<Button label="Try again" onPress={() => q.refetch()} />} />
      ) : (
        CATEGORIES.map((c) => {
          const twin = q.data?.twins.find((t) => t.category === c);
          const mine = q.data?.myCounts[c] ?? 0;
          return (
            <View key={c} style={s.card}>
              <View style={s.cardHead}>
                <CategoryMark category={c} size={MARK_SIZE} color={colors.inkSecondary} />
                <Text variant="label" tone="secondary">{CATEGORY_META[c].short}</Text>
              </View>
              {twin ? (
                <View style={s.twin}>
                  {/* The braid is the hero; tap a twist to see the place it stands for. */}
                  <TwinBraid twin={twin} maxWidth={braidWidth} interactive />
                  <PressableScale onPress={() => router.push(`/(app)/user/${twin.userId}`)} style={s.open}
                    accessibilityRole="button" accessibilityLabel={`Open @${twin.username}'s profile, ${MATCH_LABEL[twin.match.label]}, ${twin.match.overlap} places you both ranked`}>
                    <Text variant="label">See @{twin.username}</Text>
                    <Icon name="chevron.right" fallback="›" size={12} color={colors.inkTertiary} />
                  </PressableScale>
                </View>
              ) : mine < 3 ? (
                <Text variant="callout" tone="secondary">Rank {3 - mine} more to compare.</Text>
              ) : (
                <LooseThread kind="parallel" title="No crossings yet." body="Pick a place together." style={s.empty} />
              )}
            </View>
          );
        })
      )}
    </ScrollView>
    <StatusScrim />
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    back: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, paddingHorizontal: GUTTER, minHeight: 44, alignSelf: 'flex-start' },
    head: { paddingHorizontal: GUTTER, gap: SPACE.sm, marginBottom: SPACE.lg },
    card: { marginHorizontal: GUTTER, marginBottom: SPACE.sm, padding: SPACE.lg, gap: SPACE.sm, borderRadius: RADIUS.lg, backgroundColor: c.surface },
    cardHead: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
    twin: { gap: SPACE.sm },
    open: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, minHeight: 44, alignSelf: 'flex-start' },
    empty: { paddingVertical: SPACE.lg },
  }),
);
