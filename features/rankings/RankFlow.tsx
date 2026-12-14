import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedReaction, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { useRankings } from '../../lib/hooks';
import { useSession } from '../../lib/session';
import { CATEGORY_META, normalizeCategory, rankOf, type Category } from '../../lib/categories';
import { nextCompareState, type CompareAnswer } from '../../lib/rankInsert';
import { rerankPlace } from '../../lib/api/rankings';
import { toUserMessage } from '../../lib/errors';
import { parseIdParam } from '../../lib/params';
import { qk } from '../../lib/queryClient';
import { Button } from '../../design/controls';
import { PressableScale, Text, haptic } from '../../design/primitives';
import { feel } from '../../design/feel';
import { makeStyles, useTheme } from '../../design/theme';
import { GUTTER, MOTION, RADIUS, SPACE } from '../../design/tokens';
import { RankString } from './RankString';
import { beadSlot } from './stringLayout';

/**
 * Rank a place inside one of your lists by answering "which did you like
 * more?" against a midpoint item — binary search, ~log2(n) taps
 * (lib/rankInsert, unit-tested). The place itself is excluded from the pool,
 * so re-ranking never compares a place against itself.
 *
 * Presentation (docs/design-language.md §7): your list hangs on a string as
 * beads; the new place's bead slides toward its slot with each answer, lands
 * with one haptic, and the rank counts in at rankHero size.
 */
export function RankFlow() {
  const s = useStyles();
  const { reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const qc = useQueryClient();
  const params = useLocalSearchParams<{ placeId?: string; category?: string; name?: string; fresh?: string }>();
  const placeId = parseIdParam(params.placeId);
  const category = normalizeCategory(params.category) ?? 'food';
  const name = typeof params.name === 'string' ? params.name : 'this place';
  const { userId } = useSession();
  const list = useRankings(userId, category);

  const pool = useMemo(() => (list.data ?? []).filter((r) => r.placeId !== placeId), [list.data, placeId]);
  const [lo, setLo] = useState(0);
  const [hi, setHi] = useState<number | null>(null);
  const [rank, setRank] = useState<number | null>(null);
  const [landed, setLanded] = useState(false);
  const [saving, setSaving] = useState(false);
  /** Pool index of the rival when the answer was "too close to call". */
  const [tieIndex, setTieIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!list.isSuccess || hi !== null) return;
    if (pool.length === 0) setRank(1);
    else setHi(pool.length);
  }, [list.isSuccess, pool.length, hi]);

  const meta = CATEGORY_META[category];
  const steps = Math.max(1, Math.ceil(Math.log2(pool.length + 1)));
  const done = rank !== null;
  const mid = hi !== null ? Math.floor((lo + hi) / 2) : 0;
  const rival = pool[mid];
  const total = pool.length + 1;
  const slot = beadSlot(pool.length, hi !== null ? { lo, hi } : null, rank);

  // The bead has come to rest in its final slot: the category's landing feel
  // (haptic texture + a bead click pitched by rank), and VoiceOver hears
  // where it landed. Guarded so it fires once per landing. Only here: answers
  // keep their light select tick, scrolling has none.
  const landedRef = useRef(false);
  const onLanded = useCallback(() => {
    if (landedRef.current || rank === null) return;
    landedRef.current = true;
    feel.land(category, rank, total);
    AccessibilityInfo.announceForAccessibility(`${name} is your ${rankOf(rank, total, category)}`);
    setLanded(true);
  }, [rank, name, total, category]);

  const finish = () => router.dismissTo({ pathname: '/(app)/map', params: placeId ? { place: placeId } : {} });

  if (!placeId) {
    return <View style={[s.root, s.center]}><Text variant="heading">Nothing to rank.</Text></View>;
  }

  const answer = (a: CompareAnswer) => {
    if (hi === null) return;
    haptic.select();
    const res = nextCompareState(lo, hi, a);
    setTieIndex(a === 'tie' ? mid : null);
    if (res.done) setRank(res.rank);
    else { setLo(res.window.lo); setHi(res.window.hi); }
  };

  const startOver = () => {
    landedRef.current = false;
    setLanded(false); setRank(null); setTieIndex(null); setLo(0); setHi(pool.length);
  };

  const save = async () => {
    if (rank === null) return;
    setSaving(true);
    try {
      await rerankPlace(placeId, category, rank);
      // The landing already fired the one feel for this flow.
      qc.invalidateQueries({ queryKey: qk.rankingsAll });
      qc.invalidateQueries({ queryKey: qk.place(placeId) });
      qc.invalidateQueries({ queryKey: qk.pinsAll });
      finish();
    } catch (e) {
      Alert.alert("Couldn't save your ranking", toUserMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const entering = reduceMotion ? undefined : FadeIn.duration(MOTION.fadeMs);
  const exiting = reduceMotion ? undefined : FadeOut.duration(MOTION.fadeMs);

  return (
    <View style={[s.root, { paddingTop: insets.top + SPACE.lg, paddingBottom: insets.bottom + SPACE.lg }]}>
      <View style={s.header}>
        <Text variant="label" tone="secondary">
          {params.fresh ? 'Saved · ' : ''}Your {meta.plural}
        </Text>
        <Text variant="title" accessibilityRole="header">
          Where does {name} land?
        </Text>
      </View>

      {list.isLoading ? (
        <View style={s.center}><ActivityIndicator /></View>
      ) : list.isError ? (
        <View style={s.center}>
          <Text variant="callout" tone="secondary">{toUserMessage(list.error)}</Text>
          <Button kind="secondary" label="Try again" onPress={() => list.refetch()} style={{ marginTop: SPACE.md }} />
        </View>
      ) : (
        <>
          <RankString pool={pool} slot={slot} rivalIndex={done ? null : mid} rank={rank}
            category={category} name={name} reduceMotion={reduceMotion} onLanded={onLanded} tieIndex={tieIndex} />

          {done ? (
            landed ? (
              <RankNumeral rank={rank} caption={rankCaption(rank, total, category)} animate={!reduceMotion} />
            ) : null
          ) : rival ? (
            <Animated.View key={rival.placeId} entering={entering} exiting={exiting} style={s.compare}>
              <Text variant="heading" style={s.centerText}>Which did you like more?</Text>
              <Choice title={name} subtitle="the one you're ranking" onPress={() => answer('better')} emphasized testID="rank-better" />
              <Choice title={rival.name} subtitle={`#${rival.position} · ${rival.neighborhood ?? rival.address}`} onPress={() => answer('worse')} testID="rank-worse" />
              <View style={s.minor}>
                <Button kind="quiet" label="Too close to call" onPress={() => answer('tie')} />
              </View>
              <Text variant="caption" tone="tertiary" style={s.centerText}>
                {steps === 1 ? 'One question' : `About ${steps} questions`}
              </Text>
            </Animated.View>
          ) : null}
        </>
      )}

      <View style={s.footer}>
        {done ? (
          <>
            <Button label="Save ranking" onPress={save} busy={saving} testID="rank-save" />
            {pool.length > 0 ? <Button kind="quiet" label="Start over" onPress={startOver} /> : null}
          </>
        ) : (
          <Button kind="quiet" label="Skip for now" onPress={finish} />
        )}
      </View>
    </View>
  );
}

function rankCaption(rank: number, total: number, category: Category): string {
  const line = `Your ${rankOf(rank, total, category)}`;
  return rank === 1 && total > 1 ? `${line}, your new favorite` : line;
}

/**
 * The payoff: your number in rankHero, red because it's yours. Counts up from
 * 1 on a gentle spring; under Reduce Motion it shows the final number.
 */
function RankNumeral({ rank, caption, animate }: { rank: number; caption: string; animate: boolean }) {
  const s = useStyles();
  const [shown, setShown] = useState(animate ? 1 : rank);
  const count = useSharedValue(animate ? 1 : rank);

  useEffect(() => {
    if (!animate) { count.value = rank; setShown(rank); return; }
    count.value = withSpring(rank, MOTION.gentle);
  }, [rank, animate, count]);

  useAnimatedReaction(
    () => Math.round(count.value),
    (now, prev) => { if (now !== prev) scheduleOnRN(setShown, now); },
  );

  return (
    <Animated.View entering={animate ? FadeIn.duration(MOTION.fadeMs) : undefined} style={s.result}
      accessible accessibilityLabel={caption}>
      <Text variant="rankHero" tone="thread" numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1}>{shown}</Text>
      <Text variant="callout" tone="secondary">{caption}</Text>
    </Animated.View>
  );
}

/** A comparison answer: a big ink card. The place being ranked gets the heavier ink edge. */
function Choice({ title, subtitle, onPress, emphasized, testID }: { title: string; subtitle: string; onPress: () => void; emphasized?: boolean; testID?: string }) {
  const s = useStyles();
  return (
    <PressableScale onPress={onPress} testID={testID} accessibilityLabel={`${title}, ${subtitle}`}
      accessibilityHint="Choose the one you liked more"
      style={[s.choice, emphasized && s.choiceEmphasized]}>
      <Text variant="placeName" numberOfLines={2} style={s.centerText}>{title}</Text>
      <Text variant="caption" tone="secondary" numberOfLines={1}>{subtitle}</Text>
    </PressableScale>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg, paddingHorizontal: GUTTER },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    centerText: { textAlign: 'center' },
    header: { gap: SPACE.sm, marginBottom: SPACE.md },
    compare: { gap: SPACE.sm, paddingVertical: SPACE.md },
    choice: {
      minHeight: 96, borderRadius: RADIUS.lg, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center',
      padding: SPACE.lg, gap: SPACE.xs, borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline,
    },
    choiceEmphasized: { borderColor: c.ink, borderWidth: 1.5 },
    minor: { alignItems: 'center' },
    result: { paddingVertical: SPACE.md },
    footer: { gap: SPACE.xs },
  }),
);
