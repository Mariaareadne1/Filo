import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFollowList } from '../../lib/hooks';
import { useSession } from '../../lib/session';
import { parseIdParam } from '../../lib/params';
import { Button } from '../../design/controls';
import { Icon, PressableScale, Text } from '../../design/primitives';
import { Knot, LooseThread } from '../../design/Thread';
import { StatusScrim } from '../../design/StatusScrim';
import { makeStyles, useTheme } from '../../design/theme';
import { GUTTER, HIT, KNOT, SPACE } from '../../design/tokens';
import { useDockClearance } from '../../design/Dock';
import { BackButton } from '../common/BackButton';

export function FollowListScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const clearance = useDockClearance();
  const params = useLocalSearchParams<{ userId?: string; mode?: string }>();
  const { userId: me } = useSession();
  const userId = parseIdParam(params.userId) ?? me;
  const mode = params.mode === 'following' ? 'following' : 'followers';
  const list = useFollowList(userId, mode);

  return (
    <View style={[s.root, { paddingTop: insets.top + SPACE.sm }]}>
      <BackButton fallback="/(app)/profile" style={s.back} />
      <Text variant="title" style={s.title} accessibilityRole="header">{mode === 'followers' ? 'Followers' : 'Following'}</Text>
      <FlatList
        data={list.data ?? []}
        keyExtractor={(p) => p.id}
        contentContainerStyle={[s.list, { paddingBottom: clearance }]}
        ListEmptyComponent={list.isLoading ? <ActivityIndicator color={colors.inkSecondary} /> : list.isError ? (
          <LooseThread kind="tangle" title="Couldn't load this." action={<Button label="Try again" onPress={() => list.refetch()} />} />
        ) : (
          <LooseThread kind="unknotted" title={mode === 'following' && userId === me ? 'Tie your first knot.' : mode === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}
            body={mode === 'following' && userId === me ? 'Follow a friend from their profile and their places join your map.' : undefined} />
        )}
        renderItem={({ item }) => (
          <PressableScale style={s.row} onPress={() => router.push(`/(app)/user/${item.id}`)} accessibilityLabel={`${item.display_name}, @${item.username}`}>
            <Knot name={item.display_name} size={KNOT.row} />
            <View style={s.body}>
              <Text variant="bodyStrong" numberOfLines={1}>{item.display_name}</Text>
              <Text variant="caption" tone="secondary">@{item.username}</Text>
            </View>
            <Icon name="chevron.right" fallback="›" size={14} color={colors.inkTertiary} />
          </PressableScale>
        )}
      />
      <StatusScrim />
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    back: { paddingHorizontal: GUTTER },
    title: { paddingHorizontal: GUTTER, marginBottom: SPACE.md },
    list: { paddingHorizontal: GUTTER },
    row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, minHeight: HIT + SPACE.lg },
    body: { flex: 1 },
  }),
);
