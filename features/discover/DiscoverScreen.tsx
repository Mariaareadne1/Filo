import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { keepPreviousData, useQueries, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { useSession } from '../../lib/session';
import { useProfile } from '../../lib/hooks';
import { CATEGORIES, CATEGORY_META, type Category } from '../../lib/categories';
import { parseQuery } from '../../lib/discovery/parseQuery';
import { fetchLens, fetchLikeYou, searchDiscovery, type DiscoveryResult, type LensId } from '../../lib/api/discovery';
import { toUserMessage } from '../../lib/errors';
import { qk } from '../../lib/queryClient';
import { Glass } from '../../design/Glass';
import { Button, GlassChip, GlassIconButton } from '../../design/controls';
import { Icon, PressableScale, Text, haptic } from '../../design/primitives';
import { StatusScrim } from '../../design/StatusScrim';
import { LooseThread } from '../../design/Thread';
import { PullThread, usePullThread } from '../../design/PullThread';
import { makeStyles, useTheme } from '../../design/theme';
import { CONTROL, GUTTER, RADIUS, SPACE, TYPE } from '../../design/tokens';
import { useDockClearance } from '../../design/Dock';
import { useLocationAccess } from '../map/useLocationAccess';
import { CARD_BODY, PlaceCard, PlaceRow, STAMP_MIN_HEIGHT } from './PlaceCard';
import { PlaceStampSkeleton } from './PlaceStamp';
import { myMarksKeys, useMyMarks, type MyMark } from './useMyMarks';
import { useTearToSave } from './useTearToSave';

const EXAMPLES = [
  'Quiet cafes to work in the afternoon',
  'First date spot in Brooklyn',
  'Vintage shops around the Lower East Side',
  'Dinner near campus my friends saved',
];

/**
 * Each title says whose places these are and why they're here
 * (docs/design-language.md §9). Empty sections are hidden.
 */
interface Lens { id: LensId; title: string; about: string; featured?: boolean }
const LENSES: Lens[] = [
  { id: 'new_to_network', title: 'Saved by friends this month', about: 'Not on your map yet', featured: true },
  { id: 'like_you', title: 'Ranked high by people with your taste', about: 'Their favorites, from lists that rank like yours' },
  { id: 'hidden_gems', title: 'Loved by friends, known by few', about: 'A friend ranks it near the top, and few people have it pinned' },
  { id: 'disagree', title: 'Where your friends disagree', about: 'One friend ranks it high, another low' },
  { id: 'trending', title: 'Saved most near campus lately', about: 'The most new saves nearby in the last two weeks' },
  { id: 'most_pinned', title: 'On the most maps', about: 'The places the most people have saved' },
];

const NO_FRIENDS = 'Follow a few friends and their places will show up here.';

const CARD = { width: 220, image: 120 };
const FEATURED = { width: 300, image: 170 };

function useDebounced(value: string, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function DiscoverScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const clearance = useDockClearance();
  const { userId } = useSession();
  const location = useLocationAccess();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [cat, setCat] = useState<Category | null>(null);
  const q = useDebounced(query.trim(), 300);
  const parsed = useMemo(() => (q.length >= 2 ? parseQuery(q) : null), [q]);
  const qc = useQueryClient();
  // While a stamp is held for tearing, neither the page nor the carousels scroll.
  const [tearing, setTearing] = useState(false);

  // Pull the thread: refetch what Discover shows, and your marks on it.
  const refresh = useCallback(() => {
    const marks = myMarksKeys(userId);
    return Promise.all([
      qc.refetchQueries({ queryKey: ['discover-lens'], type: 'active' }),
      qc.refetchQueries({ queryKey: ['discover-search'], type: 'active' }),
      qc.refetchQueries({ queryKey: marks.pins, type: 'active' }),
      qc.refetchQueries({ queryKey: marks.ranks, type: 'active' }),
      qc.refetchQueries({ queryKey: qk.profile(userId ?? ''), type: 'active' }),
    ]);
  }, [qc, userId]);
  const pull = usePullThread(refresh);

  const search = useQuery({
    queryKey: ['discover-search', q],
    enabled: !!parsed,
    queryFn: async () => {
      const device = parsed?.nearMe && location.access === 'granted' ? await location.current() : null;
      return searchDiscovery(parsed!, device);
    },
    staleTime: 30_000,
  });

  const openOnMap = (r: DiscoveryResult) => {
    haptic.select();
    router.navigate({ pathname: '/(app)/map', params: { place: r.placeId } });
  };

  return (
    <View style={{ flex: 1 }}>
    <Animated.ScrollView
      style={s.root}
      onScroll={pull.onScroll}
      scrollEventThrottle={16}
      refreshControl={pull.refreshControl}
      scrollEnabled={!tearing}
      contentContainerStyle={{ paddingTop: insets.top + SPACE.md, paddingBottom: clearance + SPACE.xl }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <View style={s.head}>
        <Text variant="hero" accessibilityRole="header">Discover</Text>
        <GlassIconButton symbol="person.2" fallback="◎" label="Friend activity" onPress={() => router.push('/(app)/feed')} />
      </View>

      <Glass style={s.searchBox} radius={RADIUS.lg}>
        <Icon name="magnifyingglass" fallback="⌕" size={17} color={colors.inkSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Describe a place or a vibe"
          placeholderTextColor={colors.inkTertiary}
          style={s.input}
          returnKeyType="search"
          clearButtonMode="while-editing"
          accessibilityLabel="Describe what you're looking for"
          testID="discover-input"
        />
        {search.isFetching ? <ActivityIndicator size="small" color={colors.inkSecondary} /> : null}
      </Glass>

      {parsed ? (
        <SearchResults parsed={parsed} search={search} onOpen={openOnMap} />
      ) : focused ? (
        <View style={s.suggestions}>
          <Text variant="label" tone="secondary">Try</Text>
          {EXAMPLES.map((e) => (
            <PressableScale key={e} style={s.suggestion} onPress={() => setQuery(e)} accessibilityLabel={`Try: ${e}`}>
              <Icon name="arrow.up.right" fallback="↗" size={13} color={colors.inkTertiary} />
              <Text variant="body">{e}</Text>
            </PressableScale>
          ))}
        </View>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips} style={{ flexGrow: 0 }}>
            <GlassChip label="All" selected={cat === null} onPress={() => setCat(null)} />
            {CATEGORIES.map((c) => (
              <GlassChip key={c} label={CATEGORY_META[c].short} mark={c}
                selected={cat === c} onPress={() => setCat(cat === c ? null : c)} />
            ))}
          </ScrollView>

          <Lenses category={cat} me={userId} onOpen={openOnMap} tearing={tearing} onGrip={setTearing} />
        </>
      )}
    </Animated.ScrollView>
    <PullThread pull={pull} top={insets.top} />
    <StatusScrim />
    </View>
  );
}

function SearchResults({ parsed, search, onOpen }: {
  parsed: NonNullable<ReturnType<typeof parseQuery>>;
  search: { data?: { results: DiscoveryResult[]; relaxed: boolean }; isError: boolean; isSuccess: boolean; error: unknown };
  onOpen: (r: DiscoveryResult) => void;
}) {
  const s = useStyles();
  const { colors } = useTheme();
  const marks = useMyMarks();
  const filters = [
    parsed.category ? CATEGORY_META[parsed.category].plural : null,
    parsed.near ? `near ${parsed.near.label}` : parsed.nearMe ? 'near you' : null,
    parsed.friendsOnly ? 'saved by friends' : null,
  ].filter(Boolean);
  const results = search.data?.results ?? [];
  return (
    <View style={s.results}>
      {filters.length > 0 ? (
        <Text variant="label" tone="secondary">Showing {filters.join(', ')}</Text>
      ) : null}
      {search.data?.relaxed ? (
        <Text variant="caption" tone="secondary">No exact matches, so these are the closest places.</Text>
      ) : null}
      {parsed.notes.length > 0 ? (
        <View style={s.note} accessible accessibilityLabel={parsed.notes.join(' ')}>
          <Icon name="info.circle" fallback="i" size={13} color={colors.inkTertiary} />
          <Text variant="caption" tone="tertiary" style={{ flex: 1 }}>{parsed.notes.join(' ')}</Text>
        </View>
      ) : null}
      {search.isError ? (
        <Text variant="callout" tone="danger">{toUserMessage(search.error, 'Search is unavailable right now.')}</Text>
      ) : search.isSuccess && results.length === 0 ? (
        <Text variant="callout" tone="secondary">
          Nothing matches that yet{parsed.friendsOnly ? ' among places your friends saved' : ''}. Try fewer words, or add a place with +.
        </Text>
      ) : (
        <View style={s.resultList}>
          {results.map((r) => <PlaceRow key={r.placeId} place={r} mine={marks.get(r.placeId)} onPress={() => onOpen(r)} />)}
        </View>
      )}
    </View>
  );
}

async function loadLens(id: LensId, me: string, category: Category | null): Promise<DiscoveryResult[]> {
  if (id === 'like_you') {
    // Taste is compared within one list, so this lens only runs with a category.
    return category ? (await fetchLikeYou(me, category)).results : [];
  }
  return fetchLens(id, category);
}

/**
 * All lens sections, loaded together so the screen can tell "everything
 * failed" (one error thread with Try again) and "nothing to show" (one
 * empty thread) apart from a section that is simply empty.
 */
interface LensesProps {
  category: Category | null;
  me: string | null;
  onOpen: (r: DiscoveryResult) => void;
  /** A stamp is held for tearing: carousels hold still. */
  tearing: boolean;
  onGrip: (active: boolean) => void;
}

function Lenses({ category, me, onOpen, tearing, onGrip }: LensesProps) {
  const router = useRouter();
  const marks = useMyMarks();
  const tear = useTearToSave();
  const profile = useProfile(me);
  // Like-you needs a category; without one it isn't asked for at all.
  const lenses = LENSES.filter((l) => l.id !== 'like_you' || category !== null);
  const queries = useQueries({
    queries: lenses.map((l) => ({
      queryKey: ['discover-lens', l.id, category ?? 'all'],
      enabled: !!me,
      staleTime: 60_000,
      // Switching chips keeps the old cards up until the new ones land: no jump.
      placeholderData: keepPreviousData,
      queryFn: () => loadLens(l.id, me!, category),
    })),
  });

  const noFriends = profile.data?.following === 0;
  const allFailed = queries.length > 0 && queries.every((q) => q.isError);
  const allEmpty = queries.every((q) => q.isSuccess && q.data.length === 0);

  const findFriends = <Button label="Find friends" onPress={() => router.push('/pin/search')} />;

  if (allFailed) {
    return (
      <LooseThread kind="tangle" title="Couldn't load this."
        action={<Button label="Try again" onPress={() => queries.forEach((q) => q.refetch())} />} />
    );
  }
  if (noFriends && allEmpty) {
    return <LooseThread kind="unknotted" title="Tie your first knot." body={NO_FRIENDS} action={findFriends} />;
  }
  if (allEmpty) {
    return <LooseThread title={category ? `Nothing here yet for ${CATEGORY_META[category].plural}.` : 'Nothing here yet.'} />;
  }
  return (
    <>
      {noFriends ? <LooseThread kind="unknotted" title="Tie your first knot." body={NO_FRIENDS} action={findFriends} /> : null}
      {lenses.map((l, i) => (
        <LensSection key={l.id} lens={l} data={queries[i]} marks={marks} onOpen={onOpen}
          torn={tear.torn} onTear={tear.tear} tearing={tearing} onGrip={onGrip} />
      ))}
    </>
  );
}

interface LensSectionProps {
  lens: Lens;
  data: UseQueryResult<DiscoveryResult[]>;
  marks: Map<string, MyMark>;
  onOpen: (r: DiscoveryResult) => void;
  torn: ReadonlySet<string>;
  onTear: (r: DiscoveryResult) => void;
  tearing: boolean;
  onGrip: (active: boolean) => void;
}

function LensSection({ lens, data, marks, onOpen, torn, onTear, tearing, onGrip }: LensSectionProps) {
  const s = useStyles();
  const size = lens.featured ? FEATURED : CARD;
  // A section only appears when it has something to show; a failed one
  // stays out of the way unless every section failed (see Lenses).
  if (data.isError || (data.isSuccess && data.data.length === 0)) return null;
  const minHeight = size.image + CARD_BODY;
  return (
    <View style={s.lens}>
      <View style={s.lensHead}>
        <Text variant="placeName" accessibilityRole="header">{lens.title}</Text>
        <Text variant="callout" tone="secondary">{lens.about}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.cards}
        snapToInterval={size.width + SPACE.md} decelerationRate="fast" scrollEnabled={!tearing}>
        {!data.data
          ? [0, 1].map((i) => <PlaceStampSkeleton key={i} width={size.width} minHeight={STAMP_MIN_HEIGHT} />)
          : data.data.slice(0, 8).map((r) => (
            <PlaceCard key={r.placeId} place={r} width={size.width} imageHeight={size.image}
              mine={marks.get(r.placeId)} onPress={() => onOpen(r)}
              torn={torn.has(r.placeId)} onTear={() => onTear(r)} onGrip={onGrip} />
          ))}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    head: { paddingHorizontal: GUTTER, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    searchBox: { marginHorizontal: GUTTER, marginTop: SPACE.lg, minHeight: CONTROL.lg, flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, paddingHorizontal: SPACE.lg },
    input: { fontFamily: TYPE.body.fontFamily, fontSize: TYPE.body.fontSize, flex: 1, color: c.ink, minHeight: CONTROL.md },
    suggestions: { paddingHorizontal: GUTTER, paddingTop: SPACE.xl, gap: SPACE.xs },
    suggestion: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, minHeight: CONTROL.md },
    chips: { paddingHorizontal: GUTTER, gap: SPACE.sm, paddingTop: SPACE.lg, paddingBottom: SPACE.sm },
    results: { paddingHorizontal: GUTTER, paddingTop: SPACE.lg, gap: SPACE.sm },
    note: { flexDirection: 'row', gap: SPACE.xs, alignItems: 'flex-start' },
    resultList: { marginTop: SPACE.xs },
    lens: { marginTop: SPACE.xxl, gap: SPACE.md },
    lensHead: { paddingHorizontal: GUTTER, gap: SPACE.xxs },
    cards: { paddingHorizontal: GUTTER, gap: SPACE.md },
  }),
);
