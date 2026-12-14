import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { useDeletePin, usePlaceDetail, useSavePin, useUpdatePin } from '../../lib/hooks';
import { useSession } from '../../lib/session';
import { CATEGORY_META, rankOf, type Category } from '../../lib/categories';
import { placePhotoUrl } from '../../lib/search';
import { toUserMessage } from '../../lib/errors';
import type { PinRow, PinStatus } from '../../lib/api/pins';
import type { PlaceRank } from '../../lib/api/rankings';
import { useUploads } from '../../contexts/UploadContext';
import { Button } from '../../design/controls';
import { Icon, PressableScale, Text, haptic } from '../../design/primitives';
import { CategoryMark } from '../../design/CategoryMark';
import { Bead, Knot, KnotStrip, ThreadRow } from '../../design/Thread';
import { makeStyles, useTheme } from '../../design/theme';
import { BEAD, CONTROL, HIT, RADIUS, SPACE, TYPE } from '../../design/tokens';
import { formatAddress } from './formatAddress';
import { openDirections, sharePlace } from './placeLinks';
import { ThreadHistory } from './ThreadHistory';

const MAX_NOTE = 150;
/** How long the save-threading bead takes before the comparison opens. */
const THREADING_MS = 700;

interface Props {
  placeId: string;
  onRemoved: () => void;
}

export function PlaceDetail({ placeId, onRemoved }: Props) {
  const s = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const { userId } = useSession();
  const detail = usePlaceDetail(placeId);
  const save = useSavePin();
  const update = useUpdatePin(placeId);
  const remove = useDeletePin(placeId);
  const { startUpload, uploads } = useUploads();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const place = detail.data?.place ?? null;
  const pins = useMemo(() => detail.data?.pins ?? [], [detail.data]);
  const mine = pins.find((p) => p.user_id === userId) ?? null;
  const others = pins.filter((p) => p.user_id !== userId);
  const ranks = useMemo(() => detail.data?.ranks ?? [], [detail.data]);
  const myRank = ranks.find((r) => r.userId === userId) ?? null;
  const rankByUser = useMemo(() => new Map(ranks.map((r) => [r.userId, r])), [ranks]);
  const photos = useMemo(() => {
    const list = pins.map((p) => p.photo_url).filter((u): u is string => !!u);
    if (place?.photo_url) list.push(place.photo_url);
    return Array.from(new Set(list)).slice(0, 8);
  }, [pins, place]);

  if (detail.isLoading) {
    return <View style={s.center}><ActivityIndicator color={colors.inkSecondary} /></View>;
  }
  if (detail.isError || !place) {
    return (
      <View style={s.center}>
        <Text variant="callout" tone="secondary">{toUserMessage(detail.error, "Couldn't load this place.")}</Text>
        <Button kind="secondary" label="Try again" onPress={() => detail.refetch()} style={{ marginTop: SPACE.md }} />
      </View>
    );
  }

  const meta = CATEGORY_META[place.category];
  const address = formatAddress(place.address);
  const busy = save.isPending || update.isPending;

  const setStatus = (status: PinStatus) => {
    const onError = (e: unknown) => Alert.alert("Couldn't save", toUserMessage(e));
    if (!mine) {
      // A first save is felt by the threading bead (useSheetThreading), not
      // here. A first "Been" (visited) then opens the comparison once the bead lands.
      const onSuccess = status === 'visited'
        ? () => setTimeout(() => router.push({ pathname: '/pin/rank', params: { placeId: place.id, category: place.category, name: place.name, fresh: '1' } }), THREADING_MS)
        : undefined;
      save.mutate({ place, status, impression: null }, { onError, onSuccess });
    } else if (mine.status !== status) {
      haptic.commit();
      update.mutate({ pinId: mine.id, status }, { onError });
    }
  };

  const saveNote = () => {
    if (!mine) return;
    update.mutate(
      { pinId: mine.id, impression: draft },
      { onSuccess: () => setEditing(false), onError: (e) => Alert.alert("Couldn't save note", toUserMessage(e)) },
    );
  };

  const addPhoto = async () => {
    if (!mine || !userId) return;
    // The system picker (PHPicker) needs no library permission: Filo only
    // ever receives the one photo the person picks.
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.85 });
    if (!res.canceled && res.assets[0]) startUpload(mine.id, userId, res.assets[0].uri);
  };

  const confirmRemove = () => {
    if (!mine) return;
    Alert.alert('Remove from your map?', `${place.name} will leave your map, rankings and boards.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: () => remove.mutate(mine.id, {
          onSuccess: () => { haptic.warn(); onRemoved(); },
          onError: (e) => Alert.alert("Couldn't remove", toUserMessage(e)),
        }),
      },
    ]);
  };

  const uploading = mine ? uploads.get(mine.id)?.status === 'uploading' : false;

  return (
    <View style={s.root}>
      {/* Preview detent: who/what/where + your relationship */}
      <View style={s.kickerRow}>
        <CategoryMark category={place.category} size={14} color={colors.inkSecondary} />
        <Text variant="caption" tone="secondary">
          {meta.label}{place.neighborhood ? ` · ${place.neighborhood}` : ''}
        </Text>
      </View>
      <Text variant="placeName" accessibilityRole="header">{place.name}</Text>
      {address ? <Text variant="callout" tone="secondary" numberOfLines={1}>{address}</Text> : null}

      {others.length > 0 ? (
        <View style={s.relation}>
          <KnotStrip names={others.map((p) => p.user.username)} total={others.length} />
        </View>
      ) : null}

      {/* One Been/Want control. Your choice is red: it's yours. */}
      <StatusToggle status={mine?.status ?? null} busy={busy} onChange={setStatus} />

      <View style={s.tools}>
        <Tool symbol="list.number" fallback="#" label="Rank" disabled={!mine}
          bead={myRank ? <Bead n={myRank.position} size={BEAD.hero} /> : undefined}
          a11yLabel={myRank ? `Rank. Your ${rankOf(myRank.position, myRank.total, myRank.category)}` : undefined}
          onPress={() => router.push({ pathname: '/pin/rank', params: { placeId: place.id, category: place.category, name: place.name } })} />
        <Tool symbol="square.stack" fallback="▤" label="Board" disabled={!mine}
          onPress={() => mine && router.push({ pathname: '/pin/add-to-board', params: { pinId: mine.id, placeName: place.name } })} />
        <Tool symbol="arrow.triangle.turn.up.right.diamond" fallback="➤" label="Go" onPress={() => openDirections(place)} />
        <Tool symbol="square.and.arrow.up" fallback="↑" label="Share" onPress={() => sharePlace(place, mine?.impression)} />
      </View>

      {photos.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.photos}>
          {photos.map((u) => (
            <Image key={u} source={{ uri: placePhotoUrl(u, 480) ?? undefined }} style={s.photo} contentFit="cover"
              transition={150} accessibilityIgnoresInvertColors accessible accessibilityLabel={`Photo of ${place.name}`} />
          ))}
        </ScrollView>
      ) : null}

      {/* Your note */}
      {mine ? (
        <Section title="Your take">
          {editing ? (
            <View style={s.noteEdit}>
              <BottomSheetTextInput
                value={draft}
                onChangeText={(t) => setDraft(t.slice(0, MAX_NOTE))}
                placeholder="What should a friend know?"
                placeholderTextColor={colors.inkTertiary}
                multiline
                autoFocus
                style={s.noteInput}
                accessibilityLabel="Your note about this place"
              />
              <View style={s.noteBar}>
                <Text variant="caption" tone="tertiary">{MAX_NOTE - draft.length} left</Text>
                <View style={s.noteButtons}>
                  <Button kind="quiet" label="Cancel" onPress={() => setEditing(false)} />
                  <Button label="Save" onPress={saveNote} busy={update.isPending} />
                </View>
              </View>
            </View>
          ) : (
            <PressableScale
              style={s.noteCard}
              pressedScale={0.99}
              onPress={() => { setDraft(mine.impression ?? ''); setEditing(true); }}
              accessibilityLabel={mine.impression ? `Your note: ${mine.impression}. Edit` : 'Add a note'}
            >
              <Text variant="body" tone={mine.impression ? 'primary' : 'tertiary'}>
                {mine.impression ? `“${mine.impression}”` : 'Add a note for your friends…'}
              </Text>
            </PressableScale>
          )}
          <View style={s.inlineActions}>
            <Button kind="quiet" symbol="camera" fallback="◎" label={uploading ? 'Uploading…' : mine.photo_url ? 'Replace photo' : 'Add photo'}
              onPress={addPhoto} disabled={uploading} />
            {myRank ? <RankLine rank={myRank} label="Your" mine /> : null}
          </View>
        </Section>
      ) : null}

      {/* How your rank of it moved; renders nothing until it has moved. */}
      {mine && myRank && userId ? (
        <ThreadHistory userId={userId} placeId={place.id}
          rank={{ category: myRank.category, position: myRank.position, total: myRank.total }} />
      ) : null}

      {/* Friends' takes, tied to the place on one grey thread. Only real pins, never padded. */}
      {others.length > 0 ? (
        <Section title={others.length === 1 ? 'From 1 person you follow' : `From ${others.length} people`}>
          <View>
            {others.map((p, i) => (
              <ThreadRow key={p.id} tone="friend" railWidth={SPACE.xxxl}
                knot={<Knot name={p.user.display_name || p.user.username} mine={p.user_id === userId} />}
                isFirst={i === 0} isLast={i === others.length - 1}>
                <FriendTake pin={p} rank={rankByUser.get(p.user_id) ?? null}
                  onPress={() => router.push(`/(app)/user/${p.user_id}`)} />
              </ThreadRow>
            ))}
          </View>
        </Section>
      ) : null}

      {mine ? (
        <Button kind="danger" label="Remove from my map" onPress={confirmRemove} busy={remove.isPending} style={s.remove} testID="sheet-remove" />
      ) : null}
    </View>
  );
}

interface StatusToggleProps {
  status: PinStatus | null;
  busy: boolean;
  onChange: (status: PinStatus) => void;
}

const STATUS_OPTIONS: { value: PinStatus; label: string; symbol: string; on: string; fallback: string; testID: string }[] = [
  { value: 'want_to_go', label: 'Want to go', symbol: 'bookmark', on: 'bookmark.fill', fallback: '◇', testID: 'sheet-want' },
  { value: 'visited', label: 'Been', symbol: 'checkmark.circle', on: 'checkmark.circle.fill', fallback: '○', testID: 'sheet-been' },
];

/** Want to go / Been as one two-way control. The selected side is red (yours); the other is ink. */
function StatusToggle({ status, busy, onChange }: StatusToggleProps) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <View style={s.status} accessibilityRole="radiogroup" accessibilityLabel="Your place">
      {STATUS_OPTIONS.map((o) => {
        const on = status === o.value;
        return (
          <PressableScale key={o.value} style={[s.statusSide, on && { backgroundColor: colors.thread }]}
            onPress={() => onChange(o.value)} disabled={busy}
            accessibilityRole="radio" accessibilityLabel={o.label} accessibilityState={{ checked: on, busy }}
            testID={o.testID}>
            {busy && on ? <ActivityIndicator color={colors.onThread} /> : (
              <Icon name={on ? o.on : o.symbol} fallback={o.fallback} size={16} color={on ? colors.onThread : colors.ink} />
            )}
            <Text variant="bodyStrong" style={{ color: on ? colors.onThread : colors.ink }}>{o.label}</Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

/** "Your #1 of 1 food spot": red for yours, ink for a friend's. */
function RankLine({ rank, label, mine }: { rank: PlaceRank; label: string; mine?: boolean }) {
  return <Text variant="count" tone={mine ? 'thread' : 'secondary'}>{label} {rankOf(rank.position, rank.total, rank.category as Category)}</Text>;
}

function FriendTake({ pin, rank, onPress }: { pin: PinRow; rank: PlaceRank | null; onPress: () => void }) {
  const s = useStyles();
  return (
    <PressableScale style={s.take} pressedScale={0.99} onPress={onPress}
      accessibilityLabel={`@${pin.user.username}, ${pin.status === 'visited' ? 'has been' : 'wants to go'}${pin.impression ? `: ${pin.impression}` : ''}`}>
      <View style={s.flex}>
        <View style={s.takeHead}>
          <Text variant="bodyStrong">@{pin.user.username}</Text>
          <Text variant="caption" tone="tertiary">{pin.status === 'visited' ? 'been' : 'wants to go'}</Text>
        </View>
        {pin.impression ? <Text variant="callout">“{pin.impression}”</Text> : null}
        {rank ? <RankLine rank={rank} label="Their" /> : null}
      </View>
    </PressableScale>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const s = useStyles();
  return (
    <View style={s.section}>
      <Text variant="label" tone="secondary" accessibilityRole="header">{title}</Text>
      {children}
    </View>
  );
}

interface ToolProps {
  symbol: string;
  fallback: string;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Shown in place of the icon, e.g. your rank bead. */
  bead?: React.ReactNode;
  a11yLabel?: string;
}

function Tool({ symbol, fallback, label, onPress, disabled, bead, a11yLabel }: ToolProps) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <PressableScale style={s.tool} onPress={onPress} disabled={disabled} accessibilityLabel={a11yLabel ?? label}
      accessibilityHint={disabled ? 'Save this place first' : undefined}>
      {bead ?? <View style={s.toolIcon}><Icon name={symbol} fallback={fallback} size={19} color={colors.ink} /></View>}
      <Text variant="caption" tone="secondary">{label}</Text>
    </PressableScale>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    root: { gap: SPACE.sm },
    center: { paddingVertical: SPACE.xxl, alignItems: 'center' },
    flex: { flex: 1 },
    kickerRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs },
    relation: { marginTop: SPACE.xs },
    status: {
      flexDirection: 'row', gap: SPACE.xs, marginTop: SPACE.md, padding: SPACE.xs,
      borderRadius: RADIUS.md, backgroundColor: c.surfaceSunk,
    },
    statusSide: {
      flex: 1, minHeight: CONTROL.md, borderRadius: RADIUS.sm, paddingHorizontal: SPACE.md,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACE.sm,
    },
    tools: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACE.sm },
    tool: { alignItems: 'center', gap: SPACE.xs, minWidth: HIT + SPACE.xl, paddingVertical: SPACE.xs },
    toolIcon: { width: HIT, height: HIT, borderRadius: HIT / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surfaceSunk },
    photos: { gap: SPACE.sm, paddingVertical: SPACE.sm },
    photo: { width: 148, height: 108, borderRadius: RADIUS.md, backgroundColor: c.surfaceSunk },
    section: { marginTop: SPACE.lg, gap: SPACE.sm },
    noteCard: { backgroundColor: c.surface, borderRadius: RADIUS.md, padding: SPACE.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline },
    noteEdit: { backgroundColor: c.surface, borderRadius: RADIUS.md, padding: SPACE.md, gap: SPACE.sm },
    // minHeight, not height: the note grows with Dynamic Type instead of clipping.
    noteInput: { minHeight: CONTROL.lg + SPACE.xl, fontFamily: TYPE.body.fontFamily, fontSize: TYPE.body.fontSize, color: c.ink, textAlignVertical: 'top' },
    noteBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    noteButtons: { flexDirection: 'row', gap: SPACE.sm },
    inlineActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    take: { flexDirection: 'row', gap: SPACE.md, backgroundColor: c.surface, borderRadius: RADIUS.md, padding: SPACE.md, borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline },
    takeHead: { flexDirection: 'row', alignItems: 'baseline', gap: SPACE.sm },
    remove: { marginTop: SPACE.xl },
  }),
);
