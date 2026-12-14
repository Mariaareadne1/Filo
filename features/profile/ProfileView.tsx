import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Share, StyleSheet, Switch, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import {
  useBoards, useFollowRequests, useFollowState, useProfile, useRankingSummary, useSetPrivacy, useToggleFollow, useUserPins,
} from '../../lib/hooks';
import { useSession } from '../../lib/session';
import { supabase } from '../../lib/supabase';
import { CATEGORY_META } from '../../lib/categories';
import { computeStreak } from '../../lib/streak';
import { toUserMessage } from '../../lib/errors';
import type { PinRow } from '../../lib/api/pins';
import type { FollowState } from '../../lib/api/social';
import { GlassIconButton, GlassSegmented } from '../../design/controls';
import { Icon, PressableScale, Text } from '../../design/primitives';
import { CategoryMark } from '../../design/CategoryMark';
import { StatusScrim } from '../../design/StatusScrim';
import { PullThread, usePullThread } from '../../design/PullThread';
import { makeStyles, useTheme } from '../../design/theme';
import { GUTTER, HIT, MOTION, RADIUS, SPACE } from '../../design/tokens';
import { useDockClearance } from '../../design/Dock';
import { BoardCover } from '../boards/BoardCover';
import { closestTwin } from '../social/twinsModel';
import { useTwins } from '../social/useTwins';
import { FollowButton } from '../social/FollowButton';
import { ShareCardSheet } from '../share/ShareCardSheet';
import { useJoinedAt } from './useJoinedAt';
import { isBetaMember } from './beta';
import { LoadError } from './LoadError';
import { ProfileHeader, type CountItem } from './ProfileHeader';
import { TopThree } from './TopThree';
import { TwinTeaser } from './TwinTeaser';

type PlacesTab = 'visited' | 'want_to_go';

const MAX_PLACES = 40;
const BOARD_COVER_HEIGHT = 96;
const BOARD_CARD_WIDTH = 150;
const PLACE_ICON = 34;
const PLACE_MARK = 18;
const BACK_ICON = 18;
const ROW_HEIGHT = 56;

/** One profile view for yourself and for others; privacy gates everything server-side. */
export function ProfileView({ userId }: { userId: string }) {
  const s = useStyles();
  const { colors, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const clearance = useDockClearance();
  const { userId: me } = useSession();
  const isOwn = userId === me;

  const profile = useProfile(userId);
  const pins = useUserPins(userId);
  const ranks = useRankingSummary(userId);
  const boards = useBoards(isOwn ? userId : null);
  const requests = useFollowRequests();
  const followState = useFollowState(isOwn ? null : userId);
  const toggleFollow = useToggleFollow(userId);
  const setPrivacy = useSetPrivacy();
  const twins = useTwins(isOwn ? me : null);
  const [tab, setTab] = useState<PlacesTab>('visited');
  const [sharing, setSharing] = useState(false);
  const joinedAt = useJoinedAt(userId);
  const pull = usePullThread(() => Promise.all([profile.refetch(), pins.refetch(), ranks.refetch(), boards.refetch(), requests.refetch(), twins.refetch()]));

  const p = profile.data;
  const list = useMemo(() => (pins.data ?? []).filter((x) => x.status === tab), [pins.data, tab]);
  const streak = useMemo(() => computeStreak(pins.data ?? []), [pins.data]);
  const pendingCount = isOwn ? requests.data?.length ?? 0 : 0;
  const state = followState.data ?? 'none';
  // RLS hides a private account's pins from non-followers; reflect that honestly.
  const locked = !isOwn && !!p?.is_private && state !== 'active';
  const twin = useMemo(() => closestTwin(twins.data?.twins ?? []), [twins.data]);

  if (profile.isLoading) return <View style={[s.root, s.center]}><ActivityIndicator color={colors.inkSecondary} /></View>;
  if (!p) {
    return (
      <View style={[s.root, s.center]}>
        <Text variant="heading">{profile.isError ? toUserMessage(profile.error) : 'This profile isn’t available.'}</Text>
      </View>
    );
  }

  const openTwins = () => router.push('/(app)/twins');
  const openFollows = (mode: 'followers' | 'following') =>
    locked ? undefined : () => router.push({ pathname: '/(app)/follow-list', params: { userId, mode } });
  const counts: CountItem[] = [
    { label: `${p.pins} ${p.pins === 1 ? 'place' : 'places'}` },
    { label: `${p.followers} ${p.followers === 1 ? 'follower' : 'followers'}`, onPress: openFollows('followers') },
    { label: `${p.following} following`, onPress: openFollows('following') },
    ...(isOwn && streak > 0 ? [{ label: `${streak} week streak` }] : []),
  ];

  const onFollow = async (current: FollowState): Promise<FollowState> => {
    try {
      return await toggleFollow.mutateAsync(current);
    } catch (e) {
      Alert.alert("Couldn't update", toUserMessage(e));
      throw e;
    }
  };

  const signOut = () =>
    Alert.alert('Sign out of Filo?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);

  return (
    <View style={{ flex: 1 }}>
    <Animated.ScrollView
      style={s.root}
      contentContainerStyle={{ paddingTop: insets.top + SPACE.md, paddingBottom: clearance + SPACE.lg }}
      onScroll={pull.onScroll}
      scrollEventThrottle={16}
      refreshControl={pull.refreshControl}
    >
      <View style={s.topBar}>
        {!isOwn ? (
          <PressableScale onPress={() => router.back()} style={s.back} accessibilityLabel="Back">
            <Icon name="chevron.left" fallback="‹" size={BACK_ICON} color={colors.ink} />
            <Text variant="bodyStrong">Back</Text>
          </PressableScale>
        ) : <View />}
        <GlassIconButton symbol="square.and.arrow.up" fallback="↑" label="Share profile"
          onPress={() => Share.share({ message: `@${p.username} on Filo, the map their friends would draw` })} />
      </View>

      <ProfileHeader displayName={p.display_name} username={p.username} avatarUrl={p.avatar_url}
        isPrivate={p.is_private} isOwn={isOwn} counts={counts} sinceBeta={isBetaMember(joinedAt.data)} />

      {!isOwn ? (
        <View style={s.section}>
          <FollowButton state={state} username={p.username} isPrivate={p.is_private} onToggle={onFollow}
            disabled={followState.isLoading} testID="profile-follow" />
        </View>
      ) : null}

      {pendingCount > 0 ? (
        <PressableScale style={s.banner} onPress={() => router.push('/(app)/requests')} accessibilityLabel={`${pendingCount} follow requests`}>
          <Icon name="person.badge.plus" fallback="+" size={18} color={colors.ink} />
          <Text variant="bodyStrong" style={{ flex: 1 }}>{pendingCount} follow {pendingCount === 1 ? 'request' : 'requests'}</Text>
          <Icon name="chevron.right" fallback="›" size={14} color={colors.inkTertiary} />
        </PressableScale>
      ) : null}

      {locked ? (
        <View style={s.locked}>
          <Icon name="lock" fallback="🔒" size={26} color={colors.inkTertiary} />
          <Text variant="heading">This account is private</Text>
          <Text variant="callout" tone="secondary" style={{ textAlign: 'center' }}>
            {state === 'pending' ? 'Your request is waiting for approval.' : 'Follow to request access to their places and rankings.'}
          </Text>
        </View>
      ) : (
        <>
          {/* Top three in each category */}
          <SectionHead title={isOwn ? 'Your top three' : 'Top three'}
            action={isOwn && (ranks.data?.length ?? 0) > 0 ? 'Share' : undefined} onAction={() => setSharing(true)} />
          {ranks.isError ? <LoadError onRetry={() => ranks.refetch()} /> : ranks.data && ranks.data.length > 0 ? (
            <TopThree summary={ranks.data} isOwn={isOwn}
              onOpen={(category) => router.push({ pathname: '/(app)/rankings', params: { userId, category } })} />
          ) : ranks.isLoading ? null : (
            <Text variant="callout" tone="secondary" style={s.pad}>
              {isOwn ? 'Rank places you’ve been and your top three appear here.' : 'No rankings yet.'}
            </Text>
          )}

          {/* Closest taste twin (yours only; omitted when there is none) */}
          {twin ? (
            <>
              <SectionHead title="Taste twin" action="All twins" onAction={openTwins} />
              <TwinTeaser twin={twin} onPress={openTwins} />
            </>
          ) : null}

          {/* Boards (own) */}
          {isOwn ? (
            <>
              <SectionHead title="Boards" action={boards.data && boards.data.length > 0 ? 'See all' : undefined} onAction={() => router.navigate('/(app)/boards')} />
              {boards.isError ? <LoadError onRetry={() => boards.refetch()} /> : boards.data && boards.data.length > 0 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.boardRow}>
                  {boards.data.slice(0, 8).map((b) => (
                    <PressableScale key={b.id} style={s.boardCard} onPress={() => router.push(`/(app)/board/${b.id}`)} accessibilityLabel={`${b.name}, ${b.pinCount} places`}>
                      <BoardCover covers={b.covers} categories={b.categories} name={b.name} height={BOARD_COVER_HEIGHT} />
                      <Text variant="label" numberOfLines={1} style={s.boardName}>{b.name}</Text>
                    </PressableScale>
                  ))}
                </ScrollView>
              ) : boards.isLoading ? null : (
                <View style={s.emptyRow}>
                  <Text variant="callout" tone="secondary" style={s.emptyText}>Gather places into a guide.</Text>
                  <PressableScale onPress={() => router.push('/board-modal/create')} style={s.emptyAction} accessibilityLabel="Create a board">
                    <Text variant="label">Create a board</Text>
                  </PressableScale>
                </View>
              )}
            </>
          ) : null}

          {/* Places */}
          <SectionHead title="Places" />
          <View style={s.pad}>
            <GlassSegmented value={tab} onChange={setTab} accessibilityLabel="Which places"
              options={[{ value: 'visited', label: 'Been' }, { value: 'want_to_go', label: 'Want to go' }]} />
          </View>
          <Animated.View key={tab} style={s.places}
            entering={reduceMotion ? undefined : FadeIn.duration(MOTION.fadeMs).delay(MOTION.fadeMs / 2)}
            exiting={reduceMotion ? undefined : FadeOut.duration(MOTION.fadeMs / 2)}>
            {pins.isError ? <LoadError onRetry={() => pins.refetch()} style={s.flush} /> : pins.isLoading ? <ActivityIndicator color={colors.inkSecondary} /> : list.length === 0 ? (
              <Text variant="callout" tone="secondary">{tab === 'visited' ? 'Nothing marked as been yet.' : 'No saved places yet.'}</Text>
            ) : list.slice(0, MAX_PLACES).map((pin) => <PlaceRow key={pin.id} pin={pin} />)}
          </Animated.View>
        </>
      )}

      {isOwn ? (
        <>
          <SectionHead title="Settings" />
          <View style={s.settings}>
            <View style={s.settingRow}>
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong">Private account</Text>
                <Text variant="caption" tone="secondary">Only approved followers see your places and rankings.</Text>
              </View>
              <Switch value={p.is_private} trackColor={{ true: colors.ink }} disabled={setPrivacy.isPending}
                accessibilityLabel="Private account"
                onValueChange={(v) => setPrivacy.mutate(v, { onError: (e) => Alert.alert("Couldn't update", toUserMessage(e)) })} />
            </View>
            <PressableScale style={s.settingRow} onPress={() => router.push('/(app)/wrapped')} accessibilityLabel="Your year in Filo">
              <Text variant="bodyStrong" style={{ flex: 1 }}>Your year in Filo</Text>
              <Icon name="chevron.right" fallback="›" size={14} color={colors.inkTertiary} />
            </PressableScale>
            <PressableScale style={s.settingRow} onPress={signOut} accessibilityLabel="Sign out">
              <Text variant="bodyStrong" style={{ flex: 1 }}>Sign out</Text>
            </PressableScale>
          </View>
        </>
      ) : null}
    </Animated.ScrollView>
    <PullThread pull={pull} top={insets.top} />
    <StatusScrim />
    {isOwn && sharing ? (
      <ShareCardSheet visible onClose={() => setSharing(false)} userId={userId} name={p.username}
        categories={(ranks.data ?? []).map((r) => r.category)} />
    ) : null}
    </View>
  );
}

function SectionHead({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const s = useStyles();
  return (
    <View style={s.sectionHead}>
      <Text variant="label" tone="secondary" accessibilityRole="header">{title}</Text>
      {action && onAction ? (
        <PressableScale onPress={onAction} accessibilityLabel={action}><Text variant="label">{action}</Text></PressableScale>
      ) : null}
    </View>
  );
}

function PlaceRow({ pin }: { pin: PinRow }) {
  const s = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const meta = CATEGORY_META[pin.place.category];
  return (
    <PressableScale style={s.placeRow} onPress={() => router.navigate({ pathname: '/(app)/map', params: { place: pin.place_id } })}
      accessibilityLabel={`${pin.place.name}, ${meta.short}`} accessibilityHint="Shows it on the map">
      <View style={s.placeIcon}><CategoryMark category={pin.place.category} size={PLACE_MARK} color={colors.ink} /></View>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" numberOfLines={1}>{pin.place.name}</Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          {pin.impression ? `“${pin.impression}”` : pin.place.neighborhood ?? pin.place.address}
        </Text>
      </View>
    </PressableScale>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    center: { alignItems: 'center', justifyContent: 'center' },
    pad: { paddingHorizontal: GUTTER },
    topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: GUTTER },
    back: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, minHeight: HIT },
    section: { paddingHorizontal: GUTTER, marginTop: SPACE.lg },
    banner: {
      marginHorizontal: GUTTER, marginTop: SPACE.lg, flexDirection: 'row', alignItems: 'center', gap: SPACE.md,
      padding: SPACE.lg, borderRadius: RADIUS.md, backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline,
    },
    locked: { alignItems: 'center', gap: SPACE.sm, marginTop: SPACE.xxxl, paddingHorizontal: SPACE.xxl },
    sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: GUTTER, marginTop: SPACE.xxl, marginBottom: SPACE.sm },
    boardRow: { paddingHorizontal: GUTTER, gap: SPACE.md },
    boardCard: { width: BOARD_CARD_WIDTH, borderRadius: RADIUS.md, overflow: 'hidden', backgroundColor: c.surface },
    emptyRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: SPACE.md, paddingHorizontal: GUTTER },
    emptyText: { flexShrink: 1 },
    emptyAction: { minHeight: HIT, justifyContent: 'center' },
    flush: { paddingHorizontal: 0 },
    boardName: { padding: SPACE.sm },
    places: { paddingHorizontal: GUTTER, marginTop: SPACE.md, gap: SPACE.xxs },
    placeRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, minHeight: ROW_HEIGHT },
    placeIcon: { width: PLACE_ICON, height: PLACE_ICON, borderRadius: RADIUS.sm, backgroundColor: c.surfaceSunk, alignItems: 'center', justifyContent: 'center' },
    settings: { marginHorizontal: GUTTER, borderRadius: RADIUS.lg, backgroundColor: c.surface, overflow: 'hidden' },
    settingRow: {
      flexDirection: 'row', alignItems: 'center', gap: SPACE.md, minHeight: ROW_HEIGHT, paddingHorizontal: SPACE.lg, paddingVertical: SPACE.md,
      borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.hairline,
    },
  }),
);
