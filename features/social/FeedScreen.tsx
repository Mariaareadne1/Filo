import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFeed, useProfile } from '../../lib/hooks';
import { useSession } from '../../lib/session';
import { CATEGORY_META } from '../../lib/categories';
import { placePhotoUrl } from '../../lib/search';
import type { FeedItem } from '../../lib/api/social';
import { Button } from '../../design/controls';
import { PressableScale, Text, haptic } from '../../design/primitives';
import { CategoryMark } from '../../design/CategoryMark';
import { Knot, LooseThread } from '../../design/Thread';
import { StatusScrim } from '../../design/StatusScrim';
import { PullThread, usePullThread } from '../../design/PullThread';
import { makeStyles, useTheme } from '../../design/theme';
import { FONT, GUTTER, KNOT, RADIUS, SPACE } from '../../design/tokens';
import { useDockClearance } from '../../design/Dock';
import { BackButton } from '../common/BackButton';

/** How long ago, in calm words. */
function ago(iso: string): string {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 60) return `${mins}m`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  return d < 7 ? `${d}d` : `${Math.round(d / 7)}w`;
}

/**
 * What the people you follow saved recently. Chronological, no ranking
 * algorithm, no ads — and it ends ("You're caught up") instead of
 * scrolling forever.
 */
export function FeedScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const clearance = useDockClearance();
  const feed = useFeed();
  const { userId } = useSession();
  // Only to tell "no friends yet" apart from "friends, but quiet".
  const me = useProfile(userId);
  const items = feed.data?.pages.flat() ?? [];
  const pull = usePullThread(() => Promise.all([feed.refetch(), me.refetch()]));
  const noFriends = me.data != null && me.data.following === 0;

  return (
    <View style={[s.root, { paddingTop: insets.top + SPACE.sm }]}>
      <BackButton fallback="/(app)/discover" style={s.back} />
      <Animated.FlatList
        data={items}
        keyExtractor={(i) => i.pin_id}
        contentContainerStyle={[s.list, { paddingBottom: clearance }]}
        onScroll={pull.onScroll}
        scrollEventThrottle={16}
        refreshControl={pull.refreshControl}
        ListHeaderComponent={<Text variant="title" style={s.title} accessibilityRole="header">Friend activity</Text>}
        onEndReachedThreshold={0.4}
        onEndReached={() => { if (feed.hasNextPage && !feed.isFetchingNextPage) feed.fetchNextPage(); }}
        renderItem={({ item }) => <FeedRow item={item} onPress={() => { haptic.select(); router.navigate({ pathname: '/(app)/map', params: { place: item.place_id } }); }} />}
        ListEmptyComponent={feed.isLoading ? <ActivityIndicator color={colors.inkSecondary} /> : feed.isError ? (
          <LooseThread kind="tangle" title="Couldn't load this." action={<Button label="Try again" onPress={() => feed.refetch()} />} />
        ) : noFriends ? (
          <LooseThread kind="unknotted" title="Tie your first knot." body="Follow a friend and what they save shows up here."
            action={<Button label="Find friends" onPress={() => router.push('/pin/search')} />} />
        ) : (
          <LooseThread title="Quiet so far." body="Follow friends to see what they save. Nothing here is ever sponsored." />
        )}
        ListFooterComponent={items.length > 0 ? (
          feed.isFetchingNextPage ? <ActivityIndicator style={{ margin: SPACE.lg }} /> :
          !feed.hasNextPage ? <Text variant="caption" tone="tertiary" style={s.end}>You're all caught up.</Text> : null
        ) : null}
      />
      <PullThread pull={pull} top={insets.top} />
      <StatusScrim />
    </View>
  );
}

function FeedRow({ item, onPress }: { item: FeedItem; onPress: () => void }) {
  const s = useStyles();
  const { colors } = useTheme();
  const meta = CATEGORY_META[item.category];
  const photo = placePhotoUrl(item.photo_url, 300);
  const verb = item.status === 'visited' ? 'has been to' : 'wants to go to';
  return (
    <PressableScale style={s.row} onPress={onPress} pressedScale={0.99}
      accessibilityLabel={`@${item.username} ${verb} ${item.place_name}${item.impression ? `: ${item.impression}` : ''}, ${ago(item.created_at)} ago`}>
      <Knot name={item.display_name} size={KNOT.row} />
      <View style={s.body}>
        <Text variant="callout">
          <Text variant="bodyStrong">@{item.username}</Text> <Text variant="callout" tone="secondary">{verb}</Text>
        </Text>
        <Text variant="heading" style={s.place} numberOfLines={2}>{item.place_name}</Text>
        <View style={s.meta}>
          <CategoryMark category={item.category} size={13} color={colors.inkTertiary} />
          <Text variant="caption" tone="tertiary">{meta.short} · {ago(item.created_at)}</Text>
        </View>
        {item.impression ? <Text variant="callout" style={s.quote}>“{item.impression}”</Text> : null}
      </View>
      {photo ? <Image source={{ uri: photo }} style={s.thumb} contentFit="cover" accessibilityIgnoresInvertColors /> : null}
    </PressableScale>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    back: { paddingHorizontal: GUTTER },
    title: { marginBottom: SPACE.md },
    list: { paddingHorizontal: GUTTER },
    row: { flexDirection: 'row', gap: SPACE.md, paddingVertical: SPACE.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.hairline },
    body: { flex: 1, gap: SPACE.xs },
    place: { fontFamily: FONT.displaySemi, fontWeight: '600', fontSize: 19, lineHeight: 23 },
    meta: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs },
    quote: { marginTop: SPACE.xxs },
    thumb: { width: 64, height: 64, borderRadius: RADIUS.sm },
    end: { textAlign: 'center', padding: SPACE.xl },
  }),
);
