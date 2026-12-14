import type { Category } from '../../lib/categories';
import type { PinRow } from '../../lib/api/pins';

/**
 * Pure map model: pins → one feature per PLACE (not per pin), so three
 * friends who pinned the same cafe produce one marker that says "3 friends"
 * instead of three stacked markers. Kept free of React/Mapbox for tests.
 *
 * Marker family (deliberately small, docs/design-language.md §5):
 *   mine_visited / mine_saved — yours   → red bead, white rank numeral if ranked
 *   friend — only friends have it        → white bead, grey ring
 *   + selected (halo) and clusters, which are styled in the layer.
 */

export type MarkerKind = 'mine_visited' | 'mine_saved' | 'friend';
export type MapScope = 'all' | 'mine' | 'friends';

export interface PlaceMarker {
  placeId: string;
  name: string;
  category: Category;
  lat: number;
  lng: number;
  kind: MarkerKind;
  friendCount: number;
  /** Up to three friend usernames, most recent first. */
  friendNames: string[];
  myPinId: string | null;
  myStatus: 'visited' | 'want_to_go' | null;
  /** Your 1-based rank of this place in its category, or null if unranked / not yours. */
  myRank: number | null;
  /** You ranked it and so did someone you follow: your threads cross here (§3 #4). */
  crossed: boolean;
}

export interface MarkerFeature {
  type: 'Feature';
  id: string;
  geometry: { type: 'Point'; coordinates: [number, number] };
  properties: {
    placeId: string;
    name: string;
    category: Category;
    kind: MarkerKind;
    friendCount: number;
    /** Your rank, 0 when unranked (Mapbox expressions read 0 more reliably than null). */
    rank: number;
    /** 1 draws the braid twist on this bead; only set when the scope shows friends. */
    crossed: 0 | 1;
  };
}

export interface MarkerCollection {
  type: 'FeatureCollection';
  features: MarkerFeature[];
}

/** Your rank positions keyed by placeId (one list per category; a place has one category). */
export type MyRanks = ReadonlyMap<string, number>;

const NO_RANKS: MyRanks = new Map();
const NO_CROSSINGS: ReadonlySet<string> = new Set();

/** Flattens per-category ranking lists into a placeId → position lookup. */
export function rankLookup(lists: readonly (readonly { placeId: string; position: number }[] | undefined)[]): MyRanks {
  const out = new Map<string, number>();
  for (const list of lists) for (const r of list ?? []) out.set(r.placeId, r.position);
  return out;
}

/**
 * `crossedIds`: places where you and someone you follow both ranked it
 * (get_crossed_places). Only your visited places can carry a crossing.
 */
export function buildPlaceMarkers(
  pins: readonly PinRow[],
  myUserId: string,
  myRanks: MyRanks = NO_RANKS,
  crossedIds: ReadonlySet<string> = NO_CROSSINGS,
): PlaceMarker[] {
  const byPlace = new Map<string, PinRow[]>();
  for (const p of pins) {
    if (!Number.isFinite(p.place.lat) || !Number.isFinite(p.place.lng)) continue;
    const list = byPlace.get(p.place_id);
    if (list) list.push(p);
    else byPlace.set(p.place_id, [p]);
  }
  const out: PlaceMarker[] = [];
  for (const [placeId, list] of byPlace) {
    const mine = list.find((p) => p.user_id === myUserId) ?? null;
    const friends = list
      .filter((p) => p.user_id !== myUserId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    const place = list[0].place;
    const kind: MarkerKind = mine ? (mine.status === 'visited' ? 'mine_visited' : 'mine_saved') : 'friend';
    out.push({
      placeId,
      name: place.name,
      category: place.category,
      lat: place.lat,
      lng: place.lng,
      kind,
      friendCount: new Set(friends.map((f) => f.user_id)).size,
      friendNames: Array.from(new Set(friends.map((f) => f.user.username))).slice(0, 3),
      myPinId: mine?.id ?? null,
      myStatus: mine?.status ?? null,
      myRank: mine ? (myRanks.get(placeId) ?? null) : null,
      crossed: mine?.status === 'visited' && crossedIds.has(placeId),
    });
  }
  return out;
}

export function filterMarkers(
  markers: readonly PlaceMarker[],
  scope: MapScope,
  categories: ReadonlySet<Category>,
): PlaceMarker[] {
  return markers.filter((m) => {
    if (categories.size > 0 && !categories.has(m.category)) return false;
    if (scope === 'mine') return m.myStatus !== null;
    if (scope === 'friends') return m.friendCount > 0;
    return true;
  });
}

/** Crossings braid your thread with a friend's, so they only show when friends are on the map. */
export function showsCrossings(scope: MapScope): boolean {
  return scope === 'all' || scope === 'friends';
}

export function toFeatureCollection(markers: readonly PlaceMarker[], showCrossings = false): MarkerCollection {
  return {
    type: 'FeatureCollection',
    features: markers.map((m) => ({
      type: 'Feature',
      id: m.placeId,
      geometry: { type: 'Point', coordinates: [m.lng, m.lat] },
      properties: {
        placeId: m.placeId,
        name: m.name,
        category: m.category,
        kind: m.kind,
        friendCount: m.friendCount,
        rank: m.myRank ?? 0,
        crossed: showCrossings && m.crossed ? 1 : 0,
      },
    })),
  };
}

export interface ThreadFeature {
  type: 'Feature';
  id: string;
  geometry: { type: 'LineString'; coordinates: [number, number][] };
  properties: { category: Category };
}

export interface ThreadCollection {
  type: 'FeatureCollection';
  features: ThreadFeature[];
}

/**
 * The thread (§5): one line per category joining your ranked places in rank
 * order (#1 → #2 → …). Unranked and friends' places are skipped; a category
 * needs two ranked places to draw a line.
 */
export function buildThreadLines(markers: readonly PlaceMarker[]): ThreadCollection {
  const byCategory = new Map<Category, PlaceMarker[]>();
  for (const m of markers) {
    if (m.myRank === null || m.myStatus === null) continue;
    byCategory.set(m.category, [...(byCategory.get(m.category) ?? []), m]);
  }
  const features: ThreadFeature[] = [];
  for (const [category, list] of byCategory) {
    if (list.length < 2) continue;
    const ordered = [...list].sort((a, b) => (a.myRank ?? 0) - (b.myRank ?? 0));
    features.push({
      type: 'Feature',
      id: `thread-${category}`,
      geometry: { type: 'LineString', coordinates: ordered.map((m) => [m.lng, m.lat]) },
      properties: { category },
    });
  }
  return { type: 'FeatureCollection', features };
}

/** Human summary of social context, only from real data ("Saved by ada and 2 others"). */
export function socialLine(m: Pick<PlaceMarker, 'friendCount' | 'friendNames'>): string | null {
  if (m.friendCount === 0) return null;
  const [first, second] = m.friendNames;
  if (m.friendCount === 1) return `Pinned by @${first}`;
  if (m.friendCount === 2 && second) return `Pinned by @${first} and @${second}`;
  return `Pinned by @${first} and ${m.friendCount - 1} friends`;
}

/** Bounding box [minLng, minLat, maxLng, maxLat] for camera fitting, or null. */
export function boundsOf(markers: readonly { lat: number; lng: number }[]): [number, number, number, number] | null {
  if (markers.length === 0) return null;
  let minLat = Infinity, minLng = Infinity, maxLat = -Infinity, maxLng = -Infinity;
  for (const m of markers) {
    minLat = Math.min(minLat, m.lat); maxLat = Math.max(maxLat, m.lat);
    minLng = Math.min(minLng, m.lng); maxLng = Math.max(maxLng, m.lng);
  }
  return [minLng, minLat, maxLng, maxLat];
}
