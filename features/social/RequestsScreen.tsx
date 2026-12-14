import { ActivityIndicator, Alert, FlatList, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFollowRequests, useRespondToRequest } from '../../lib/hooks';
import { toUserMessage } from '../../lib/errors';
import { Button } from '../../design/controls';
import { PressableScale, Text, haptic } from '../../design/primitives';
import { Knot, LooseThread } from '../../design/Thread';
import { StatusScrim } from '../../design/StatusScrim';
import { makeStyles, useTheme } from '../../design/theme';
import { CONTROL, GUTTER, HIT, KNOT, SPACE } from '../../design/tokens';
import { useDockClearance } from '../../design/Dock';
import { BackButton } from '../common/BackButton';

/** Incoming follow requests (private accounts). Approve or decline each. */
export function RequestsScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const clearance = useDockClearance();
  const requests = useFollowRequests();
  const respond = useRespondToRequest();

  const act = (followerId: string, accept: boolean) => {
    if (!accept) haptic.select();
    respond.mutate({ followerId, accept }, {
      // Approving adds someone to your circle: the commit haptic marks it.
      onSuccess: () => { if (accept) haptic.commit(); },
      onError: (e) => Alert.alert("Couldn't update the request", toUserMessage(e)),
    });
  };

  return (
    <View style={[s.root, { paddingTop: insets.top + SPACE.sm }]}>
      <BackButton fallback="/(app)/profile" style={s.back} />
      <FlatList
        data={requests.data ?? []}
        keyExtractor={(r) => r.follower.id}
        contentContainerStyle={[s.list, { paddingBottom: clearance }]}
        ListHeaderComponent={
          <View style={s.head}>
            <Text variant="title" accessibilityRole="header">Follow requests</Text>
            <Text variant="callout" tone="secondary">People you approve can see your places and rankings.</Text>
          </View>
        }
        ListEmptyComponent={
          requests.isLoading ? <ActivityIndicator color={colors.inkSecondary} /> :
          requests.isError ? <LooseThread kind="tangle" title="Couldn't load this." action={<Button label="Try again" onPress={() => requests.refetch()} />} /> :
          <LooseThread title="No requests waiting." />
        }
        renderItem={({ item }) => {
          const busy = respond.isPending && respond.variables?.followerId === item.follower.id;
          return (
            <View style={s.row}>
              <PressableScale style={s.who} onPress={() => router.push(`/(app)/user/${item.follower.id}`)}
                accessibilityLabel={`${item.follower.display_name}, @${item.follower.username}`}>
                <Knot name={item.follower.display_name} size={KNOT.row} />
                <View style={s.body}>
                  <Text variant="bodyStrong" numberOfLines={1}>{item.follower.display_name}</Text>
                  <Text variant="caption" tone="secondary">@{item.follower.username}</Text>
                </View>
              </PressableScale>
              {/* Quiet per-row actions: a filled button repeated down the list is too loud. */}
              <Button kind="quiet" label="Decline" accessibilityLabel={`Decline @${item.follower.username}`} hitSlop={SPACE.xs} onPress={() => act(item.follower.id, false)} disabled={busy} style={s.btn} />
              <Button kind="secondary" label="Approve" accessibilityLabel={`Approve @${item.follower.username}`} hitSlop={SPACE.xs} onPress={() => act(item.follower.id, true)} busy={busy} style={s.btn} />
            </View>
          );
        }}
      />
      <StatusScrim />
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    back: { paddingHorizontal: GUTTER },
    list: { paddingHorizontal: GUTTER, gap: SPACE.sm },
    head: { gap: SPACE.xs, marginBottom: SPACE.lg },
    row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, minHeight: HIT + SPACE.lg },
    who: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
    body: { flex: 1 },
    btn: { minHeight: CONTROL.sm, paddingHorizontal: SPACE.md },
  }),
);
