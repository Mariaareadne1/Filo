import { useCallback, useMemo, useState } from 'react';
import { ActionSheetIOS, ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';
import { useProfile, useRankings, useRemoveRanking, useRerank } from '../../lib/hooks';
import { useSession } from '../../lib/session';
import { CATEGORIES, CATEGORY_META, normalizeCategory, rankOf, type Category } from '../../lib/categories';
import { parseIdParam } from '../../lib/params';
import { toUserMessage } from '../../lib/errors';
import type { RankedPlace } from '../../lib/api/rankings';
import { Button, GlassChip } from '../../design/controls';
import { Icon, PressableScale, Text, haptic } from '../../design/primitives';
import { LooseThread, ThreadRow } from '../../design/Thread';
import { feel } from '../../design/feel';
import { StatusScrim } from '../../design/StatusScrim';
import { makeStyles, useTheme } from '../../design/theme';
import { GUTTER, RADIUS, SHADOW, SPACE } from '../../design/tokens';
import { useDockClearance } from '../../design/Dock';
import { BackButton } from '../common/BackButton';
import { gapEnds, previewPosition, type DragState } from './dragPreview';
import { LiftBead, StringGap } from './RankRow';

/**
 * A person's ranked lists. Owners can reorder by dragging (long-press),
 * or without dragging via each row's menu / VoiceOver actions — every move
 * goes through the atomic rerank_place RPC with an optimistic update.
 *
 * Dragging is moving a bead along your string (research §3 #11): the bead
 * lifts with a red ring, the string runs on through the gap it left, the
 * other beads' numbers preview where they'd land, and the drop lands with
 * the category's feel.
 */
export function RankingsScreen() {
  const s = useStyles();
  const { colors, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const clearance = useDockClearance();
  const params = useLocalSearchParams<{ userId?: string; category?: string }>();
  const { userId: me } = useSession();
  const target = parseIdParam(params.userId) ?? me;
  const isOwn = target === me;
  const [cat, setCat] = useState<Category>(normalizeCategory(params.category) ?? 'cafe');
  const owner = useProfile(isOwn ? null : target);
  const list = useRankings(target, cat);
  const rerank = useRerank(cat);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const remove = useRemoveRanking(cat);

  const meta = CATEGORY_META[cat];
  const items = useMemo(() => list.data ?? [], [list.data]);
  const who = isOwn ? 'Your' : owner.data ? `${owner.data.display_name.split(' ')[0]}'s` : 'Their';

  const commitMove = useCallback((placeId: string, position: number) => {
    rerank.mutate({ placeId, position }, { onError: (e) => Alert.alert("Couldn't move it", toUserMessage(e)) });
  }, [rerank]);

  const move = useCallback((placeId: string, position: number) => {
    haptic.select();
    commitMove(placeId, position);
  }, [commitMove]);

  const confirmRemove = useCallback((item: RankedPlace) => {
    Alert.alert(`Remove ${item.name} from your ${meta.plural}?`, 'It stays on your map. Only the ranking is removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => remove.mutate(item.placeId, {
        onSuccess: () => haptic.warn(),
        onError: (e) => Alert.alert("Couldn't remove", toUserMessage(e)),
      }) },
    ]);
  }, [remove, meta.plural]);

  const openMenu = useCallback((item: RankedPlace) => {
    const n = items.length;
    const options = ['Move to top', 'Move up', 'Move down', 'Remove ranking', 'Cancel'];
    const run = (i: number) => {
      if (i === 0 && item.position > 1) move(item.placeId, 1);
      if (i === 1 && item.position > 1) move(item.placeId, item.position - 1);
      if (i === 2 && item.position < n) move(item.placeId, item.position + 1);
      if (i === 3) confirmRemove(item);
    };
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions({ options, destructiveButtonIndex: 3, cancelButtonIndex: 4, title: item.name }, run);
    } else {
      Alert.alert(item.name, undefined, options.slice(0, 4).map((t, i) => ({ text: t, onPress: () => run(i) })).concat({ text: 'Cancel', onPress: () => undefined }));
    }
  }, [items.length, move, confirmRemove]);

  const renderItem = useCallback(({ item, drag, isActive, getIndex }: RenderItemParams<RankedPlace>) => {
    const index = getIndex() ?? item.position - 1;
    const pos = index + 1;
    // While a drag is on, each bead shows where it would land.
    const shown = previewPosition(index, dragState);
    return (
      <ScaleDecorator activeScale={reduceMotion ? 1 : 1.03}>
        <ThreadRow tone={isOwn ? 'mine' : 'friend'}
          knot={<LiftBead n={shown} mine={isOwn} lifted={isActive} reduceMotion={reduceMotion} />}
          isFirst={isActive || shown === 1} isLast={isActive || shown === items.length}>
        <PressableScale
          pressedScale={0.99}
          onLongPress={isOwn ? () => { haptic.tap(); drag(); } : undefined}
          onPress={() => { haptic.select(); router.navigate({ pathname: '/(app)/map', params: { place: item.placeId } }); }}
          style={[s.row, isActive && s.rowActive]}
          accessibilityLabel={`${item.name}, ${rankOf(pos, items.length, cat)}`}
          accessibilityHint={isOwn ? 'Opens on the map. Long press and drag to reorder, or use actions.' : 'Opens on the map'}
          accessibilityActions={isOwn ? [
            { name: 'moveUp', label: 'Move up' }, { name: 'moveDown', label: 'Move down' },
            { name: 'moveTop', label: 'Move to top' }, { name: 'remove', label: 'Remove ranking' },
          ] : undefined}
          onAccessibilityAction={(e) => {
            const a = e.nativeEvent.actionName;
            if (a === 'moveUp' && pos > 1) move(item.placeId, pos - 1);
            if (a === 'moveDown' && pos < items.length) move(item.placeId, pos + 1);
            if (a === 'moveTop' && pos > 1) move(item.placeId, 1);
            if (a === 'remove') confirmRemove(item);
          }}
        >
          <View style={s.body}>
            <Text variant="bodyStrong" numberOfLines={1}>{item.name}</Text>
            <Text variant="caption" tone="secondary" numberOfLines={1}>{item.neighborhood ?? item.address}</Text>
          </View>
          {isOwn ? (
            <PressableScale onPress={() => openMenu(item)} hitSlop={10} accessibilityLabel={`Options for ${item.name}`} style={s.more}>
              <Icon name="ellipsis" fallback="⋯" size={18} color={colors.inkSecondary} />
            </PressableScale>
          ) : null}
          {isOwn ? <Icon name="line.3.horizontal" fallback="≡" size={18} color={colors.inkTertiary} /> : null}
        </PressableScale>
        </ThreadRow>
      </ScaleDecorator>
    );
  }, [isOwn, items.length, cat, move, confirmRemove, openMenu, router, s, colors, dragState, reduceMotion]);

  const onDragEnd = useCallback(({ data, from, to }: { data: RankedPlace[]; from: number; to: number }) => {
    setDragState(null);
    if (from === to) return;
    const moved = data[to];
    feel.land(cat, to + 1, data.length);
    commitMove(moved.placeId, to + 1);
  }, [cat, commitMove]);

  return (
    <View style={[s.root, { paddingTop: insets.top + SPACE.sm }]}>
      <BackButton fallback="/(app)/profile" style={s.back} />
      <View style={s.head}>
        <Text variant="caption" tone="secondary" >Rankings, best first</Text>
        <Text variant="title" accessibilityRole="header">
          {who} {meta.plural}.
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips} style={s.chipScroller}>
        {CATEGORIES.map((c) => (
          <GlassChip key={c} label={CATEGORY_META[c].short} mark={c}
            selected={c === cat} onPress={() => setCat(c)} />
        ))}
      </ScrollView>

      {list.isLoading ? (
        <ActivityIndicator style={{ marginTop: SPACE.xxl }} color={colors.inkSecondary} />
      ) : list.isError ? (
        <LooseThread kind="tangle" title="Couldn't load this." action={<Button label="Try again" onPress={() => list.refetch()} />} />
      ) : items.length === 0 ? (
        isOwn ? (
          <LooseThread
            kind="loose"
            title="Your thread's still loose."
            body="Open a place you've been and tap Rank. A few quick comparisons place it."
          />
        ) : (
          // A friend's empty list: grey, since red only ever means yours.
          <LooseThread kind="unknotted" title={`No ${meta.plural} ranked yet.`} />
        )
      ) : (
        <DraggableFlatList
          data={items}
          keyExtractor={(i) => i.placeId}
          renderItem={renderItem}
          activationDistance={12}
          onDragBegin={(i) => { haptic.tap(); setDragState({ from: i, to: i }); }}
          onPlaceholderIndexChange={(to) => setDragState((d) => (d && d.to !== to ? { ...d, to } : d))}
          onDragEnd={onDragEnd}
          renderPlaceholder={() => (
            <StringGap {...gapEnds(dragState?.to ?? 0, items.length)} inset={GUTTER} />
          )}
          containerStyle={{ flex: 1 }}
          contentContainerStyle={[s.list, { paddingBottom: clearance }]}
        />
      )}
      <StatusScrim />
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    back: { paddingHorizontal: GUTTER },
    head: { paddingHorizontal: GUTTER, gap: SPACE.xs },
    chipScroller: { flexGrow: 0, marginTop: SPACE.md },
    chips: { paddingHorizontal: GUTTER, gap: SPACE.sm, paddingVertical: SPACE.xs },
    list: { paddingHorizontal: GUTTER, paddingTop: SPACE.md },
    row: {
      flexDirection: 'row', alignItems: 'center', gap: SPACE.md, minHeight: 64, paddingHorizontal: SPACE.lg,
      backgroundColor: c.surface, borderRadius: RADIUS.md, borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline,
    },
    rowActive: { ...SHADOW.float, borderColor: c.thread },
    body: { flex: 1, gap: SPACE.xxs },
    more: { width: 32, height: 44, alignItems: 'center', justifyContent: 'center' },
  }),
);
