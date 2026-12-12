import { StyleSheet, View } from 'react-native';
import { CATEGORY_META } from '../../lib/categories';
import type { DiscoveryResult } from '../../lib/api/discovery';
import { Glass } from '../../design/Glass';
import { Icon, PressableScale, Text } from '../../design/primitives';
import { AvatarKnot } from '../../design/Thread';
import { makeStyles, useTheme } from '../../design/theme';
import { CATEGORY_TINT, RADIUS, SPACE } from '../../design/tokens';

interface PlaceCardProps {
  place: DiscoveryResult;
  width: number;
  imageHeight: number;
  onPress: () => void;
}

/** A place as a card: its aerial photo with a frosted category label, then name, area and why it's here. */
export function PlaceCard({ place, width, imageHeight, onPress }: PlaceCardProps) {
  const s = useStyles();
  const meta = CATEGORY_META[place.category];
  const reason = place.reasons[0];
  return (
    <PressableScale style={[s.card, { width }]} onPress={onPress} pressedScale={0.98}
      accessibilityLabel={`${place.name}, ${meta.short}${place.neighborhood ? `, ${place.neighborhood}` : ''}. ${place.reasons.join('. ')}`}
      accessibilityHint="Shows it on the map">
      <PlaceImage place={place} width={width} height={imageHeight} />
      <View style={s.body}>
        <Text variant="heading" numberOfLines={2}>{place.name}</Text>
        {place.neighborhood ? <Text variant="caption" tone="secondary" numberOfLines={1}>{place.neighborhood}</Text> : null}
        {reason ? <Reason text={reason} /> : null}
      </View>
    </PressableScale>
  );
}

/** Compact row for search results: a square thumbnail, name, area and reason. */
export function PlaceRow({ place, onPress }: { place: DiscoveryResult; onPress: () => void }) {
  const s = useStyles();
  const meta = CATEGORY_META[place.category];
  return (
    <PressableScale style={s.row} onPress={onPress} pressedScale={0.99}
      accessibilityLabel={`${place.name}, ${meta.short}. ${place.reasons.join('. ')}`} accessibilityHint="Shows it on the map">
      <PlaceImage place={place} width={64} height={64} compact />
      <View style={s.rowBody}>
        <Text variant="heading" numberOfLines={1}>{place.name}</Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>{[meta.short, place.neighborhood].filter(Boolean).join(' · ')}</Text>
        {place.reasons[0] ? <Reason text={place.reasons[0]} /> : null}
      </View>
    </PressableScale>
  );
}

/**
 * The picture slot. Filo has no photos of these places yet, so it shows a
 * soft tile in the category's colour with its icon; real photos will take
 * this slot once a photo source is connected.
 */
function PlaceImage({ place, width, height, compact }: { place: DiscoveryResult; width: number; height: number; compact?: boolean }) {
  const s = useStyles();
  const { colors } = useTheme();
  const meta = CATEGORY_META[place.category];
  const tint = CATEGORY_TINT[place.category];
  return (
    <View style={[compact ? s.thumb : s.image, { width, height, backgroundColor: colors.surfaceSunk }]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: tint, opacity: 0.16 }]} />
      <View style={s.iconWrap} pointerEvents="none">
        <Icon name={meta.symbol} fallback={meta.glyph} size={compact ? 24 : Math.round(height * 0.32)} color={tint} />
      </View>
      {compact ? null : (
        <Glass radius={RADIUS.sm} variant="clear" style={s.badge} pointerEvents="none">
          <Icon name={meta.symbol} fallback={meta.glyph} size={12} color={colors.ink} />
          <Text variant="label">{meta.short}</Text>
        </Glass>
      )}
    </View>
  );
}

/** Why it's here. When a friend is behind it, they're tied to the card on a short red thread. */
function Reason({ text }: { text: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  const handle = /@([\w.]+)/.exec(text)?.[1];
  return (
    <View style={s.reason}>
      {handle ? (
        <>
          <View style={s.tie} />
          <AvatarKnot name={handle} size={20} />
        </>
      ) : (
        <Icon name="person.2.fill" fallback="●" size={11} color={colors.thread} />
      )}
      <Text variant="caption" tone="secondary" numberOfLines={1} style={{ flex: 1 }}>{text}</Text>
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    card: { borderRadius: RADIUS.lg, backgroundColor: c.surface, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline },
    image: { overflow: 'hidden' },
    thumb: { borderRadius: RADIUS.sm, overflow: 'hidden' },
    body: { padding: SPACE.md, gap: 2 },
    badge: { position: 'absolute', top: SPACE.sm, left: SPACE.sm, flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, paddingHorizontal: SPACE.sm, minHeight: 26 },
    iconWrap: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
    reason: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, marginTop: SPACE.xs },
    tie: { width: 10, height: 2, borderRadius: 1, backgroundColor: c.thread, marginRight: -SPACE.xs },
    row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, paddingVertical: SPACE.sm },
    rowBody: { flex: 1, gap: 2 },
  }),
);
