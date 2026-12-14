import { buildPlaceMarkers, buildThreadLines, filterMarkers, rankLookup, showsCrossings, socialLine, toFeatureCollection, boundsOf } from '../features/map/mapModel';
import type { PinRow } from '../lib/api/pins';

const ME = 'me';

function pin(over: Partial<PinRow> & { user_id: string; place_id: string }): PinRow {
  const placeId = over.place_id;
  return {
    id: `${over.user_id}-${placeId}`,
    status: 'visited',
    impression: null,
    photo_url: null,
    created_at: '2026-10-01T00:00:00Z',
    updated_at: null,
    user: { id: over.user_id, username: over.user_id, display_name: over.user_id, avatar_url: null },
    place: {
      id: placeId, google_place_id: `g-${placeId}`, source: 'mapbox', name: `Place ${placeId}`,
      address: '', category: 'cafe', lat: 40.8, lng: -73.96, photo_url: null, tags: [], neighborhood: null,
    },
    ...over,
  };
}

describe('buildPlaceMarkers', () => {
  test('collapses several pins at one venue into one marker with a friend count', () => {
    const markers = buildPlaceMarkers(
      [pin({ user_id: 'ada', place_id: 'p1' }), pin({ user_id: 'cal', place_id: 'p1' }), pin({ user_id: 'dee', place_id: 'p1' })],
      ME,
    );
    expect(markers).toHaveLength(1);
    expect(markers[0]).toMatchObject({ kind: 'friend', friendCount: 3, myStatus: null });
  });

  test('your own pin decides the marker kind, friends still counted', () => {
    const [m] = buildPlaceMarkers(
      [pin({ user_id: ME, place_id: 'p1', status: 'want_to_go' }), pin({ user_id: 'ada', place_id: 'p1' })],
      ME,
    );
    expect(m.kind).toBe('mine_saved');
    expect(m.friendCount).toBe(1);
    expect(m.myPinId).toBe('me-p1');
  });

  test('visited beats saved for your own marker', () => {
    const [m] = buildPlaceMarkers([pin({ user_id: ME, place_id: 'p1', status: 'visited' })], ME);
    expect(m.kind).toBe('mine_visited');
  });

  test('drops rows with invalid coordinates instead of placing them at 0,0', () => {
    const bad = pin({ user_id: 'ada', place_id: 'p9' });
    bad.place = { ...bad.place, lat: Number.NaN };
    expect(buildPlaceMarkers([bad], ME)).toHaveLength(0);
  });

  test('friend names are most-recent first and de-duplicated', () => {
    const [m] = buildPlaceMarkers(
      [
        pin({ user_id: 'ada', place_id: 'p1', created_at: '2026-10-01T00:00:00Z' }),
        pin({ user_id: 'cal', place_id: 'p1', created_at: '2026-10-05T00:00:00Z' }),
      ],
      ME,
    );
    expect(m.friendNames).toEqual(['cal', 'ada']);
  });
});

describe('filterMarkers', () => {
  const markers = buildPlaceMarkers(
    [
      pin({ user_id: ME, place_id: 'mine' }),
      pin({ user_id: 'ada', place_id: 'theirs', place: { ...pin({ user_id: 'x', place_id: 'theirs' }).place, category: 'bar' } }),
    ],
    ME,
  );
  test('scope mine keeps only places you pinned', () => {
    expect(filterMarkers(markers, 'mine', new Set()).map((m) => m.placeId)).toEqual(['mine']);
  });
  test('scope friends keeps places with at least one friend', () => {
    expect(filterMarkers(markers, 'friends', new Set()).map((m) => m.placeId)).toEqual(['theirs']);
  });
  test('category filter applies on top of scope', () => {
    expect(filterMarkers(markers, 'all', new Set(['bar'])).map((m) => m.placeId)).toEqual(['theirs']);
  });
});

describe('socialLine', () => {
  test('null when no friends — never invents social proof', () => {
    expect(socialLine({ friendCount: 0, friendNames: [] })).toBeNull();
  });
  test('names one, two, or summarises many', () => {
    expect(socialLine({ friendCount: 1, friendNames: ['ada'] })).toBe('Pinned by @ada');
    expect(socialLine({ friendCount: 2, friendNames: ['ada', 'cal'] })).toBe('Pinned by @ada and @cal');
    expect(socialLine({ friendCount: 5, friendNames: ['ada', 'cal', 'dee'] })).toBe('Pinned by @ada and 4 friends');
  });
});

test('feature collection uses [lng, lat] order and place ids', () => {
  const fc = toFeatureCollection(buildPlaceMarkers([pin({ user_id: ME, place_id: 'p1' })], ME));
  expect(fc.features[0].geometry.coordinates).toEqual([-73.96, 40.8]);
  expect(fc.features[0].id).toBe('p1');
});

test('boundsOf returns null for empty and a box otherwise', () => {
  expect(boundsOf([])).toBeNull();
  expect(boundsOf([{ lat: 1, lng: 2 }, { lat: 3, lng: -4 }])).toEqual([-4, 1, 2, 3]);
});

describe('ranks and the thread', () => {
  const at = (id: string, lng: number, category: PinRow['place']['category'] = 'cafe') =>
    pin({ user_id: ME, place_id: id, place: { ...pin({ user_id: ME, place_id: id }).place, lng, category } });

  test('your markers carry your rank; friends-only markers never do', () => {
    const ranks = rankLookup([[{ placeId: 'p1', position: 2 }, { placeId: 'p2', position: 1 }]]);
    const markers = buildPlaceMarkers([at('p1', -73.9), pin({ user_id: 'ada', place_id: 'p2' })], ME, ranks);
    expect(markers.find((m) => m.placeId === 'p1')?.myRank).toBe(2);
    expect(markers.find((m) => m.placeId === 'p2')?.myRank).toBeNull();
    expect(toFeatureCollection(markers).features.map((f) => f.properties.rank).sort()).toEqual([0, 2]);
  });

  test('joins each category in rank order, skipping unranked places and lone beads', () => {
    const ranks = rankLookup([
      [{ placeId: 'c1', position: 1 }, { placeId: 'c2', position: 2 }, { placeId: 'c3', position: 3 }],
      [{ placeId: 'b1', position: 1 }],
    ]);
    const markers = buildPlaceMarkers(
      [at('c3', -73.3), at('c1', -73.1), at('cx', -73.9), at('c2', -73.2), at('b1', -74, 'bar')],
      ME,
      ranks,
    );
    const thread = buildThreadLines(markers);
    expect(thread.features).toHaveLength(1);
    expect(thread.features[0].properties.category).toBe('cafe');
    expect(thread.features[0].geometry.coordinates.map(([lng]) => lng)).toEqual([-73.1, -73.2, -73.3]);
  });

  test('no thread without ranks', () => {
    expect(buildThreadLines(buildPlaceMarkers([at('c1', -73.1), at('c2', -73.2)], ME)).features).toEqual([]);
  });
});

describe('crossings (your thread crosses a friend\'s)', () => {
  const crossed = new Set(['p1', 'p2', 'p3']);

  test('marks your visited places that a followed friend also ranked', () => {
    const markers = buildPlaceMarkers(
      [pin({ user_id: ME, place_id: 'p1' }), pin({ user_id: 'ada', place_id: 'p1' }), pin({ user_id: ME, place_id: 'p4' })],
      ME, undefined, crossed,
    );
    const byId = new Map(markers.map((m) => [m.placeId, m.crossed]));
    expect(byId.get('p1')).toBe(true);
    expect(byId.get('p4')).toBe(false);
  });

  test('never marks a friend-only place or your want-to-go place', () => {
    const markers = buildPlaceMarkers(
      [pin({ user_id: 'ada', place_id: 'p2' }), pin({ user_id: ME, place_id: 'p3', status: 'want_to_go' })],
      ME, undefined, crossed,
    );
    expect(markers.every((m) => !m.crossed)).toBe(true);
  });

  test('defaults to no crossings when none are known', () => {
    const [m] = buildPlaceMarkers([pin({ user_id: ME, place_id: 'p1' })], ME);
    expect(m.crossed).toBe(false);
  });

  test('the GPU property is 1 only when the scope shows friends', () => {
    const markers = buildPlaceMarkers([pin({ user_id: ME, place_id: 'p1' }), pin({ user_id: ME, place_id: 'p9' })], ME, undefined, crossed);
    const props = (show: boolean) => toFeatureCollection(markers, show).features.map((f) => [f.properties.placeId, f.properties.crossed]);
    expect(props(true)).toEqual([['p1', 1], ['p9', 0]]);
    expect(props(false)).toEqual([['p1', 0], ['p9', 0]]);
    expect(toFeatureCollection(markers).features.every((f) => f.properties.crossed === 0)).toBe(true);
  });

  test('crossings show for Everyone and Friends, not Mine', () => {
    expect(showsCrossings('all')).toBe(true);
    expect(showsCrossings('friends')).toBe(true);
    expect(showsCrossings('mine')).toBe(false);
  });
});
