import { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUserPins } from '../../lib/hooks';
import { useSession } from '../../lib/session';
import { CATEGORY_META } from '../../lib/categories';
import { computeYearStats } from '../../lib/yearStats';
import { Button } from '../../design/controls';
import { Icon, PressableScale, Text } from '../../design/primitives';
import { Bead, LooseThread, ThreadRow } from '../../design/Thread';
import { StatusScrim } from '../../design/StatusScrim';
import { makeStyles, useTheme } from '../../design/theme';
import { BEAD, GUTTER, RADIUS, SPACE } from '../../design/tokens';
import { useDockClearance } from '../../design/Dock';
import { selectTopFive } from '../share/topFive';
import { useTopRanked } from '../share/useTopRanked';
import { Spool, SpoolScrubber } from './Spool';
import { MONTH_NAMES, TOP_FIVE_STOP, groupByMonth, monthAtStop } from './spoolModel';

const MONTH_LIST_MAX = 12;

/**
 * Spool, your year in Filo (research §3 #5): the places you saved this year
 * wound on a spool, one wrap a month. Drag the scrubber to unwind it month
 * by month; it ends on your top five. Only your own pins and rankings.
 */
export function YearScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const clearance = useDockClearance();
  const { width } = useWindowDimensions();
  const { userId } = useSession();
  const pins = useUserPins(userId);
  const top = useTopRanked(userId);
  const year = new Date().getFullYear();
  const [stop, setStop] = useState(0);

  const months = useMemo(() => groupByMonth(
    (pins.data ?? []).map((p) => ({ id: p.id, name: p.place.name, category: p.place.category, created_at: p.created_at })),
    year,
  ), [pins.data, year]);
  const counts = useMemo(() => months.map((m) => m.length), [months]);
  const stats = useMemo(() => computeYearStats(
    (pins.data ?? []).map((p) => ({ created_at: p.created_at, status: p.status, category: p.place.category, neighborhood: p.place.neighborhood })),
    year,
  ), [pins.data, year]);
  const five = useMemo(() => selectTopFive(top.data ?? []), [top.data]);
  const month = monthAtStop(stop);

  const body = () => {
    if (pins.isLoading) return <ActivityIndicator style={s.loading} color={colors.inkSecondary} />;
    if (pins.isError) return <LooseThread kind="tangle" title="Couldn't load this." action={<Button label="Try again" onPress={() => pins.refetch()} />} />;
    if (stats.total === 0) return <LooseThread title="Your thread's still loose." body="Save a few places this year and your spool winds itself." />;
    return (
      <>
        <View style={s.spool} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Spool counts={counts} stop={stop} width={width - GUTTER * 2} />
        </View>
        <View style={s.pad}><SpoolScrubber stop={stop} onChange={setStop} /></View>
        <View style={s.panel}>
          {stop === 0 ? <Wound total={stats.total} visited={stats.visited} topCategory={stats.topCategory} /> : null}
          {month != null ? <MonthPanel name={MONTH_NAMES[month]} places={months[month]} /> : null}
          {stop === TOP_FIVE_STOP ? <TopFivePanel places={five} loading={top.isLoading} failed={top.isError} onRetry={() => top.refetch()} /> : null}
        </View>
      </>
    );
  };

  return (
    <View style={s.fill}>
      <ScrollView style={s.root} contentContainerStyle={{ paddingTop: insets.top + SPACE.sm, paddingBottom: clearance + SPACE.lg }}>
        <PressableScale onPress={() => router.back()} style={s.back} accessibilityLabel="Back">
          <Icon name="chevron.left" fallback="‹" size={18} color={colors.ink} />
          <Text variant="bodyStrong">You</Text>
        </PressableScale>
        <View style={s.head}>
          <Text variant="caption" tone="secondary">{year} in Filo</Text>
          <Text variant="hero" accessibilityRole="header">Your year, on a spool.</Text>
        </View>
        {body()}
      </ScrollView>
      <StatusScrim />
    </View>
  );
}

function Wound({ total, visited, topCategory }: { total: number; visited: number; topCategory: keyof typeof CATEGORY_META | null }) {
  return (
    <View accessible accessibilityLabel={`${total} places saved this year, ${visited} been. Drag the thread to unwind.`}>
      <Text variant="title">{total} {total === 1 ? 'place' : 'places'}</Text>
      <Text variant="callout" tone="secondary">
        {visited} been{topCategory ? `, mostly ${CATEGORY_META[topCategory].plural}` : ''}. Pull the thread to unwind your year.
      </Text>
    </View>
  );
}

function MonthPanel({ name, places }: { name: string; places: { id: string; name: string; category: keyof typeof CATEGORY_META }[] }) {
  const s = useStyles();
  const shown = places.slice(0, MONTH_LIST_MAX);
  return (
    <View style={s.month} accessibilityLiveRegion="polite">
      <Text variant="title" accessibilityRole="header">{name}</Text>
      {places.length === 0 ? (
        <Text variant="callout" tone="secondary">A quiet month. No new places.</Text>
      ) : (
        <>
          <Text variant="caption" tone="secondary">{places.length} {places.length === 1 ? 'place' : 'places'} saved</Text>
          {shown.map((p, i) => (
            <ThreadRow key={p.id} knot={<Bead category={p.category} size={BEAD.row} />} isFirst={i === 0} isLast={i === shown.length - 1}>
              <Text variant="body" numberOfLines={1} accessibilityLabel={`${p.name}, ${CATEGORY_META[p.category].label}`}>{p.name}</Text>
            </ThreadRow>
          ))}
          {places.length > shown.length ? <Text variant="caption" tone="tertiary">and {places.length - shown.length} more</Text> : null}
        </>
      )}
    </View>
  );
}

interface TopFivePanelProps {
  places: ReturnType<typeof selectTopFive>;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
}

function TopFivePanel({ places, loading, failed, onRetry }: TopFivePanelProps) {
  const s = useStyles();
  if (loading) return <ActivityIndicator />;
  if (failed) return <LooseThread kind="tangle" title="Couldn't load this." action={<Button label="Try again" onPress={onRetry} />} />;
  return (
    <View style={s.month} accessibilityLiveRegion="polite">
      <Text variant="title" accessibilityRole="header">Your top five</Text>
      {places.length === 0 ? (
        <Text variant="callout" tone="secondary">Rank a few places and your top five land here.</Text>
      ) : places.map((p, i) => (
        <ThreadRow key={p.placeId} knot={<Bead n={p.position} size={BEAD.list} />} railWidth={BEAD.hero} isFirst={i === 0} isLast={i === places.length - 1}>
          <View accessible accessibilityLabel={`Your number ${p.position} ${CATEGORY_META[p.category].singular}: ${p.name}`}>
            <Text variant="heading" numberOfLines={1}>{p.name}</Text>
            <Text variant="caption" tone="secondary">{CATEGORY_META[p.category].short}</Text>
          </View>
        </ThreadRow>
      ))}
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    fill: { flex: 1 },
    root: { flex: 1, backgroundColor: c.bg },
    back: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, paddingHorizontal: GUTTER, minHeight: 44, alignSelf: 'flex-start' },
    head: { paddingHorizontal: GUTTER, gap: SPACE.sm, marginBottom: SPACE.xl, marginTop: SPACE.lg },
    loading: { marginTop: SPACE.xxl },
    pad: { paddingHorizontal: GUTTER },
    spool: { paddingHorizontal: GUTTER },
    panel: { marginHorizontal: GUTTER, marginTop: SPACE.lg, padding: SPACE.xl, borderRadius: RADIUS.lg, backgroundColor: c.surface },
    month: { gap: SPACE.xs },
  }),
);
