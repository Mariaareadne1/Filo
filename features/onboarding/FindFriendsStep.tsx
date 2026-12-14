import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useSession } from '../../lib/session';
import { usePeopleSearch } from '../../lib/hooks';
import { follow, unfollow, type FollowState } from '../../lib/api/social';
import type { PersonRef } from '../../lib/api/pins';
import { toUserMessage, unwrap } from '../../lib/errors';
import { useOnboarding } from '../../contexts/onboarding';
import { Button } from '../../design/controls';
import { Text } from '../../design/primitives';
import { FollowButton } from '../social/FollowButton';
import { Knot, LooseThread } from '../../design/Thread';
import { footerClearance } from '../common/layout';
import { makeStyles, useTheme } from '../../design/theme';
import { CONTROL, GUTTER, KNOT, RADIUS, SPACE } from '../../design/tokens';

/** People who actually have places on Filo, most active first. Real users only. */
async function fetchSuggestedPeople(me: string): Promise<(PersonRef & { pins: number })[]> {
  const rows = unwrap(
    await supabase.from('users').select('id, username, display_name, avatar_url, pins(count)').neq('id', me).limit(40),
  ) as unknown as (PersonRef & { pins: { count: number }[] })[];
  return rows
    .map((r) => ({ ...r, pins: r.pins?.[0]?.count ?? 0 }))
    .filter((r) => r.pins > 0)
    .sort((a, b) => b.pins - a.pins)
    .slice(0, 20);
}

/** Step 3/3: follow people, opt in to notifications, finish. */
export function FindFriendsStep() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userId } = useSession();
  const { setOnboardingComplete } = useOnboarding();
  const [query, setQuery] = useState('');
  const [following, setFollowing] = useState<Record<string, 'active' | 'pending'>>({});
  const [finishing, setFinishing] = useState(false);

  const suggested = useQuery({ queryKey: ['onboarding-people'], queryFn: () => fetchSuggestedPeople(userId!), enabled: !!userId });
  // Reflect follows that already exist (e.g. returning to this step).
  const existing = useQuery({
    queryKey: ['onboarding-existing-follows', userId],
    enabled: !!userId,
    queryFn: async () => unwrap(await supabase.from('follows').select('following_id, status').eq('follower_id', userId!)) as { following_id: string; status: 'active' | 'pending' }[],
  });
  useEffect(() => {
    if (!existing.data) return;
    setFollowing((m) => ({ ...Object.fromEntries(existing.data.map((f) => [f.following_id, f.status])), ...m }));
  }, [existing.data]);
  const search = usePeopleSearch(query);
  const searching = query.trim().length >= 2;
  const data: PersonRef[] = searching ? search.data ?? [] : suggested.data ?? [];

  /** Follow or unfollow; the button ties or loosens the knot and rolls back on failure. */
  const toggle = async (p: PersonRef, current: FollowState): Promise<FollowState> => {
    if (!userId) return current;
    try {
      if (current !== 'none') {
        await unfollow(userId, p.id);
        setFollowing((m) => Object.fromEntries(Object.entries(m).filter(([id]) => id !== p.id)));
        return 'none';
      }
      const state = await follow(userId, p.id);
      if (state !== 'none') setFollowing((m) => ({ ...m, [p.id]: state }));
      return state;
    } catch (e) {
      Alert.alert("Couldn't update", toUserMessage(e));
      throw e;
    }
  };

  const finish = async () => {
    if (!userId) return;
    setFinishing(true);
    try {
      // Contextual permission ask: they now have people whose activity matters.
      const perm = await Notifications.getPermissionsAsync();
      if (perm.status === 'undetermined' && Object.keys(following).length > 0) {
        await Notifications.requestPermissionsAsync().catch(() => undefined);
      }
      unwrap(await supabase.from('users').update({ onboarding_complete: true }).eq('id', userId).select('id').single());
      setOnboardingComplete(true);
      router.replace('/(app)/map');
    } catch (e) {
      Alert.alert("Couldn't finish setup", toUserMessage(e));
    } finally {
      setFinishing(false);
    }
  };

  return (
    <View style={[s.root, { paddingTop: insets.top + SPACE.xl }]}>
      <View style={s.head}>
        <Text variant="caption" tone="secondary" >Step 3 of 3</Text>
        <Text variant="title" accessibilityRole="header">Follow your people.</Text>
        <Text variant="callout" tone="secondary">Their places show up on your map. Private accounts approve requests first.</Text>
        <TextInput value={query} onChangeText={setQuery} placeholder="Search by name or @username"
          placeholderTextColor={colors.inkTertiary} autoCapitalize="none" autoCorrect={false}
          style={s.input} accessibilityLabel="Search people" />
      </View>
      <FlatList
        data={data}
        keyExtractor={(p) => p.id}
        contentContainerStyle={[s.list, { paddingBottom: footerClearance(insets.bottom) }]}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          suggested.isLoading || search.isFetching ? <ActivityIndicator style={s.loading} color={colors.inkSecondary} /> :
          (searching ? search.isError : suggested.isError) ? (
            <LooseThread kind="tangle" title="Couldn't load this."
              action={<Button label="Try again" onPress={() => (searching ? search.refetch() : suggested.refetch())} />} />
          ) : (
            <LooseThread kind="unknotted" title={searching ? 'No one by that name yet.' : 'Tie your first knot.'}
              body={searching ? undefined : "You're early. Invite a friend and their map will appear on yours."} />
          )
        }
        renderItem={({ item }) => {
          const state = following[item.id];
          return (
            <View style={s.row}>
              <Knot name={item.display_name} size={KNOT.row} />
              <View style={s.body}>
                <Text variant="bodyStrong" numberOfLines={1}>{item.display_name}</Text>
                <Text variant="caption" tone="secondary">@{item.username}</Text>
              </View>
              <FollowButton compact state={state ?? 'none'} username={item.username} onToggle={(cur) => toggle(item, cur)} />
            </View>
          );
        }}
      />
      <View style={[s.footer, { paddingBottom: insets.bottom + SPACE.md }]}>
        <Button label="Open my map" onPress={finish} busy={finishing} testID="onboarding-finish" />
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    head: { paddingHorizontal: GUTTER, gap: SPACE.sm },
    input: { marginTop: SPACE.md, minHeight: CONTROL.md, borderRadius: RADIUS.md, backgroundColor: c.surfaceSunk, paddingHorizontal: SPACE.lg, fontSize: 16, color: c.ink },
    list: { paddingHorizontal: GUTTER, paddingTop: SPACE.md },
    row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, minHeight: 64 },
    body: { flex: 1 },
    loading: { marginTop: SPACE.xl },
    footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: GUTTER, paddingTop: SPACE.md, backgroundColor: c.bg },
  }),
);
