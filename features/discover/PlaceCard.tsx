import { useCallback, useRef } from 'react';
import { StyleSheet, View, type AccessibilityActionEvent } from 'react-native';
import { Image } from 'expo-image';
import { CATEGORY_META } from '../../lib/categories';
import type { DiscoveryResult } from '../../lib/api/discovery';
import { placePhotoUrl } from '../../lib/search';
import { CategoryMark } from '../../design/CategoryMark';
import { Glass } from '../../design/Glass';
import { PressableScale, Text } from '../../design/primitives';
import { Bead, KnotStrip } from '../../design/Thread';
import { makeStyles, useTheme } from '../../design/theme';
import { BEAD, RADIUS, SPACE } from '../../design/tokens';
import { feel } from '../../design/feel';
import { cardPeople } from './cardPeople';
import { PlaceStamp } from './PlaceStamp';
import { markLabel, stampStateOf } from './stampState';
import type { MyMark } from './useMyMarks';

/** Height of a photo card below its image; a stamp matches image + this. */
export const CARD_BODY = 112;
const THUMB = 64;

interface PlaceCardProps {
  place: DiscoveryResult;
  width: number;
  imageHeight: number;
  /** Set when the place is already on your map. */
  mine?: MyMark | null;
  onPress: () => void;
  /** Torn just now, before the save reaches your pins. */
  torn?: boolean;
  /** Saves the place as Want to go: offered on stamps not yet on your map. */
  onTear?: () => void;
  /** A tear grip started or ended, so the screen can hold its scrolling still. */
  onGrip?: (active: boolean) => void;
}

/** Stamps are shorter than photo cards: no image to make room for. */
export const STAMP_MIN_HEIGHT = 168;

/** Discovery evidence may carry a photo; most places have none yet. */
function photoOf(place: DiscoveryResult): string | null {
  const url = place.evidence?.photo_url;
  return typeof url === 'string' && url.length > 0 ? url : null;
}

/** A tap right after a tear grip is the end of the drag, not a tap. */
const GRIP_TAP_GUARD_MS = 400;
const TEAR_ACTION = 'tear';

function cardLabel(place: DiscoveryResult, mine: MyMark | null | undefined, torn = false): string {
  const meta = CATEGORY_META[place.category];
  const yours = markLabel(mine, torn);
  return `${place.name}, ${meta.short}${place.neighborhood ? `, ${place.neighborhood}` : ''}${yours}. ${place.reasons.join('. ')}`;
}

/** A place as a card: its photo when there is one, otherwise a ticket stamp you can tear. */
export function PlaceCard({ place, width, imageHeight, mine, onPress, torn = false, onTear, onGrip }: PlaceCardProps) {
  const s = useStyles();
  const photo = photoOf(place);
  const minHeight = imageHeight + CARD_BODY;
  const gripAt = useRef(0);
  const tearable = !photo && !!onTear && stampStateOf(mine, torn).kind === 'whole';

  const grip = useCallback((on: boolean) => {
    gripAt.current = Date.now();
    onGrip?.(on);
  }, [onGrip]);
  const press = () => {
    if (Date.now() - gripAt.current < GRIP_TAP_GUARD_MS) return;
    onPress();
  };
  // VoiceOver: the same tear, from the actions rotor.
  const onAction = (e: AccessibilityActionEvent) => {
    if (e.nativeEvent.actionName !== TEAR_ACTION || !tearable) return;
    feel.tear();
    onTear?.();
  };

  return (
    <PressableScale style={{ width }} onPress={press} pressedScale={0.98}
      accessibilityLabel={cardLabel(place, mine, torn)} accessibilityHint="Shows it on the map"
      accessibilityActions={tearable ? [{ name: TEAR_ACTION, label: 'Tear off to save' }] : undefined}
      onAccessibilityAction={tearable ? onAction : undefined}>
      {photo ? (
        <View style={[s.card, { width, minHeight }]}>
          <PhotoImage place={place} uri={photo} width={width} height={imageHeight} />
          <View style={s.body}>
            <Text variant="heading" numberOfLines={2}>{place.name}</Text>
            {place.neighborhood ? <Text variant="caption" tone="secondary" numberOfLines={1}>{place.neighborhood}</Text> : null}
            <PeopleLine place={place} mine={mine} />
          </View>
        </View>
      ) : (
        <PlaceStamp place={place} width={width} minHeight={STAMP_MIN_HEIGHT} mine={mine}
          torn={torn} onTear={tearable ? onTear : undefined} onGrip={grip} />
      )}
    </PressableScale>
  );
}

/** Compact row for search results: a square thumbnail, name, area and reason. */
export function PlaceRow({ place, mine, onPress }: { place: DiscoveryResult; mine?: MyMark | null; onPress: () => void }) {
  const s = useStyles();
  const { colors } = useTheme();
  const meta = CATEGORY_META[place.category];
  return (
    <PressableScale style={s.row} onPress={onPress} pressedScale={0.99}
      accessibilityLabel={cardLabel(place, mine)} accessibilityHint="Shows it on the map">
      <View style={[s.thumb, { backgroundColor: colors.surfaceSunk }]}>
        <CategoryMark category={place.category} size={SPACE.xxl} color={colors.ink} />
      </View>
      <View style={s.rowBody}>
        <Text variant="heading" numberOfLines={1}>{place.name}</Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>{[meta.short, place.neighborhood].filter(Boolean).join(' · ')}</Text>
        {place.reasons[0] ? <Text variant="caption" tone="secondary" numberOfLines={1}>{place.reasons[0]}</Text> : null}
      </View>
      {mine ? <Bead n={mine.rank ?? undefined} category={place.category} size={BEAD.row} /> : null}
    </PressableScale>
  );
}

function PhotoImage({ place, uri, width, height }: { place: DiscoveryResult; uri: string; width: number; height: number }) {
  const s = useStyles();
  const { colors } = useTheme();
  const meta = CATEGORY_META[place.category];
  return (
    <View style={{ width, height, backgroundColor: colors.surfaceSunk }}>
      <Image source={{ uri: placePhotoUrl(uri, width * 2) ?? undefined }} style={StyleSheet.absoluteFill}
        contentFit="cover" transition={150} accessibilityIgnoresInvertColors />
      <Glass radius={RADIUS.sm} variant="clear" style={s.badge} pointerEvents="none">
        <CategoryMark category={place.category} size={SPACE.md} color={colors.ink} />
        <Text variant="label">{meta.short}</Text>
      </Glass>
    </View>
  );
}

/** Who saved it, as knots on a short thread, and your bead if it's yours. */
function PeopleLine({ place, mine }: { place: DiscoveryResult; mine?: MyMark | null }) {
  const s = useStyles();
  const people = cardPeople(place);
  return (
    <View style={s.people}>
      <View style={s.flex}>
        {people.names.length > 0 ? (
          <KnotStrip names={people.names} total={people.total} caption={people.note ?? undefined} />
        ) : people.note ? (
          <Text variant="caption" tone="secondary" numberOfLines={1}>{people.note}</Text>
        ) : null}
      </View>
      {mine ? <Bead n={mine.rank ?? undefined} category={place.category} size={BEAD.row} /> : null}
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    card: { borderRadius: RADIUS.lg, backgroundColor: c.surface, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline },
    thumb: { width: THUMB, height: THUMB, borderRadius: RADIUS.sm, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
    body: { flexGrow: 1, padding: SPACE.md, gap: SPACE.xxs },
    badge: { position: 'absolute', top: SPACE.sm, left: SPACE.sm, flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, paddingHorizontal: SPACE.sm, minHeight: SPACE.xxl },
    people: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginTop: 'auto', paddingTop: SPACE.xs },
    flex: { flex: 1 },
    row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, paddingVertical: SPACE.sm },
    rowBody: { flex: 1, gap: SPACE.xxs },
  }),
);
