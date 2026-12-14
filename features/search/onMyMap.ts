/** Place ids from a list of your pins, for "already on your map" marks in search. */
export function placeIdsOf(pins: readonly { place_id: string }[] | undefined | null): ReadonlySet<string> {
  return new Set((pins ?? []).map((p) => p.place_id));
}
