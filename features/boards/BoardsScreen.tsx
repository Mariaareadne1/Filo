import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBoards } from '../../lib/hooks';
import { useSession } from '../../lib/session';
import type { BoardSummary } from '../../lib/api/boards';
import { Button, GlassIconButton } from '../../design/controls';
import { Icon, PressableScale, Text } from '../../design/primitives';
import { LooseThread } from '../../design/Thread';
import { StatusScrim } from '../../design/StatusScrim';
import { PullThread, usePullThread } from '../../design/PullThread';
import { makeStyles, useTheme } from '../../design/theme';
import { FONT, GUTTER, RADIUS, SHADOW, SPACE } from '../../design/tokens';
import { useDockClearance } from '../../design/Dock';
import { BoardCover } from './BoardCover';

const VIS_LABEL = { private: 'Only you', friends: 'Followers', public: 'Shareable link' } as const;
const VIS_SYMBOL = { private: 'lock.fill', friends: 'person.2.fill', public: 'link' } as const;

export function BoardsScreen() {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const clearance = useDockClearance();
  const { userId } = useSession();
  const boards = useBoards(userId);
  const hasBoards = (boards.data?.length ?? 0) > 0;
  const create = () => router.push('/board-modal/create');
  const pull = usePullThread(() => boards.refetch());

  const header = (
    <View style={s.header}>
      <View style={{ flex: 1 }}>
        <Text variant="title" accessibilityRole="header">Boards</Text>
        {hasBoards ? <Text variant="callout" tone="secondary">City guides for a friend, a date or a slow Sunday</Text> : null}
      </View>
      {/* Empty state owns the single "Create a board" (docs/design-language.md §10). */}
      {hasBoards ? <GlassIconButton symbol="plus" fallback="+" label="New board" onPress={create} testID="boards-new" /> : null}
    </View>
  );

  return (
    <View style={[s.root, { paddingTop: insets.top + SPACE.md }]}>
      <Animated.FlatList
        data={boards.data ?? []}
        keyExtractor={(b) => b.id}
        numColumns={2}
        columnWrapperStyle={s.colGap}
        contentContainerStyle={[s.list, { paddingBottom: clearance + SPACE.lg }]}
        ListHeaderComponent={header}
        onScroll={pull.onScroll}
        scrollEventThrottle={16}
        refreshControl={pull.refreshControl}
        renderItem={({ item }) => <BoardCard board={item} onPress={() => router.push(`/(app)/board/${item.id}`)} />}
        ListEmptyComponent={
          boards.isLoading ? <ActivityIndicator style={{ marginTop: SPACE.xxl }} /> :
          boards.isError ? (
            <LooseThread kind="tangle" title="Couldn't load this." action={<Button label="Try again" onPress={() => boards.refetch()} />} />
          ) : (
            <LooseThread
              title="Gather places into a guide."
              body="A slow Sunday, a first date, a friend's visit."
              action={<Button label="Create a board" onPress={create} testID="boards-create" />}
            />
          )
        }
      />
      <PullThread pull={pull} top={insets.top} />
      <StatusScrim />
    </View>
  );
}

function BoardCard({ board, onPress }: { board: BoardSummary; onPress: () => void }) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <PressableScale style={s.card} onPress={onPress} pressedScale={0.97}
      accessibilityLabel={`${board.name}, ${board.pinCount} places, ${VIS_LABEL[board.visibility]}`}>
      <BoardCover covers={board.covers} categories={board.categories} name={board.name} height={148} />
      <View style={s.cardBody}>
        <Text variant="heading" numberOfLines={2} style={s.cardTitle}>{board.name}</Text>
        <View style={s.meta}>
          <Icon name={VIS_SYMBOL[board.visibility]} fallback="·" size={11} color={colors.inkTertiary} />
          <Text variant="caption" tone="tertiary">
            {board.pinCount} {board.pinCount === 1 ? 'place' : 'places'}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    list: { paddingHorizontal: GUTTER, gap: SPACE.md },
    colGap: { gap: SPACE.md },
    header: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.md, marginBottom: SPACE.md },
    card: { flex: 1, maxWidth: '50%', borderRadius: RADIUS.lg, backgroundColor: c.surface, overflow: 'hidden', ...SHADOW.card },
    cardBody: { padding: SPACE.md, gap: SPACE.xs },
    cardTitle: { fontFamily: FONT.displaySemi, fontWeight: '600', fontSize: 17, lineHeight: 21 },
    meta: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs },
  }),
);
