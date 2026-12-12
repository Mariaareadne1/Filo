import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../lib/session';
import { CATEGORIES, CATEGORY_META, type Category } from '../../lib/categories';
import { parseQuery } from '../../lib/discovery/parseQuery';
import { fetchLens, fetchLikeYou, searchDiscovery, type DiscoveryResult, type LensId } from '../../lib/api/discovery';
import { toUserMessage } from '../../lib/errors';
import { Glass } from '../../design/Glass';
import { GlassChip, GlassIconButton } from '../../design/controls';
import { Icon, PressableScale, Text, haptic } from '../../design/primitives';
import { StatusScrim } from '../../design/StatusScrim';
import { makeStyles, useTheme } from '../../design/theme';
import { GUTTER, RADIUS, SPACE } from '../../design/tokens';
import { useDockClearance } from '../../design/Dock';
import { useLocationAccess } from '../map/useLocationAccess';
import { PlaceCard, PlaceRow } from './PlaceCard';

const EXAMPLES = [
  'Quiet cafes to work in the afternoon',
  'First date spot in Brooklyn',
  'Vintage shops around the Lower East Side',
  'Dinner near campus my friends saved',
];

/** Each section says in one plain line what it is. Empty sections are hidden. */
const LENSES: { id: LensId; title: string; about: string; featured?: boolean }[] = [
  { id: 'new_to_network', title: 'New from your friends', about: 'Saved by friends this month, not on your map yet', featured: true },
  { id: 'like_you', title: 'From people with your taste', about: 'Favorites of people who rank places like you do' },
  { id: 'hidden_gems', title: 'Hidden gems', about: 'Friends love them, few people know them' },
  { id: 'disagree', title: 'Friends disagree', about: 'Your friends rank these very differently' },
  { id: 'trending', title: 'Trending near campus', about: 'Saved by the most people nearby in the last two weeks' },
  { id: 'most_pinned', title: 'Most saved', about: 'The places the most people have on their maps' },
];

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
    <ScrollView
      style={s.root}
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
              <GlassChip key={c} label={CATEGORY_META[c].short} symbol={CATEGORY_META[c].symbol} fallback={CATEGORY_META[c].glyph}
                selected={cat === c} onPress={() => setCat(cat === c ? null : c)} />
            ))}
          </ScrollView>

          {LENSES.map((l) => (
            <LensSection key={l.id} lens={l} category={cat} me={userId} onOpen={openOnMap} />
          ))}
        </>
      )}
    </ScrollView>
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
          {results.map((r) => <PlaceRow key={r.placeId} place={r} onPress={() => onOpen(r)} />)}
        </View>
      )}
    </View>
  );
}

function LensSection({ lens, category, me, onOpen }: {
  lens: (typeof LENSES)[number]; category: Category | null; me: string | null; onOpen: (r: DiscoveryResult) => void;
}) {
  const s = useStyles();
  const size = lens.featured ? FEATURED : CARD;
  const data = useQuery({
    queryKey: ['discover-lens', lens.id, category ?? 'all'],
    enabled: !!me,
    staleTime: 60_000,
    queryFn: async (): Promise<DiscoveryResult[]> => {
      if (lens.id === 'like_you') {
        // Taste is compared within one list, so this needs a category.
        if (!category) return [];
        return (await fetchLikeYou(me!, category)).results;
      }
      return fetchLens(lens.id, category);
    },
  });
  // A section only appears when it has something to show.
  if (data.isSuccess && data.data.length === 0) return null;
  if (data.isError) return null;
  return (
    <View style={s.lens}>
      <View style={s.lensHead}>
        <Text variant="placeName" accessibilityRole="header">{lens.title}</Text>
        <Text variant="callout" tone="secondary">{lens.about}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.cards}
        snapToInterval={size.width + SPACE.md} decelerationRate="fast">
        {!data.data
          ? [0, 1].map((i) => <View key={i} style={[s.placeholder, { width: size.width, height: size.image + 72 }]} />)
          : data.data.slice(0, 8).map((r) => (
            <PlaceCard key={r.placeId} place={r} width={size.width} imageHeight={size.image} onPress={() => onOpen(r)} />
          ))}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    head: { paddingHorizontal: GUTTER, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    searchBox: { marginHorizontal: GUTTER, marginTop: SPACE.lg, minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, paddingHorizontal: SPACE.lg },
    input: { flex: 1, fontSize: 17, color: c.ink, minHeight: 48 },
    suggestions: { paddingHorizontal: GUTTER, paddingTop: SPACE.xl, gap: SPACE.xs },
    suggestion: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, minHeight: 44 },
    chips: { paddingHorizontal: GUTTER, gap: SPACE.sm, paddingTop: SPACE.lg, paddingBottom: SPACE.sm },
    results: { paddingHorizontal: GUTTER, paddingTop: SPACE.lg, gap: SPACE.sm },
    note: { flexDirection: 'row', gap: SPACE.xs, alignItems: 'flex-start' },
    resultList: { marginTop: SPACE.xs },
    lens: { marginTop: SPACE.xxl, gap: SPACE.md },
    lensHead: { paddingHorizontal: GUTTER, gap: 2 },
    cards: { paddingHorizontal: GUTTER, gap: SPACE.md },
    placeholder: { borderRadius: RADIUS.lg, backgroundColor: c.surfaceSunk },
  }),
);
