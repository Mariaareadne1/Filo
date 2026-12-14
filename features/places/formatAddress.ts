/**
 * Shortens a provider address for the place sheet (docs/design-language.md §10):
 * the country is dropped, and so are the city, state and ZIP when the place
 * is in New York City. Outer boroughs keep their name ("Brooklyn"), since
 * that still tells you something; "New York" / "Manhattan" do not.
 *
 *   "2880 Broadway, New York, NY 10025, USA"           → "2880 Broadway"
 *   "1 Bedford Ave, Brooklyn, New York 11211, United States" → "1 Bedford Ave, Brooklyn"
 *   "10 Main St, Boston, MA 02108, USA"                 → "10 Main St, Boston, MA 02108"
 */

const COUNTRIES = new Set([
  'usa', 'us', 'u.s.', 'u.s.a.', 'united states', 'united states of america',
  'canada', 'uk', 'united kingdom', 'mexico', 'france', 'italy', 'spain', 'germany', 'japan',
]);

/** State (+ optional ZIP) segment for New York, in Google or Mapbox spelling. */
const NY_STATE = /^(ny|new york)(\s+\d{5}(-\d{4})?)?$/i;

/** Localities that mean "the city" itself, so they add nothing. */
const NYC_CITY = new Set(['new york', 'new york city', 'manhattan']);

/** Other NYC localities: kept as a name, but their state/ZIP goes. */
const NYC_BOROUGHS = new Set([
  'brooklyn', 'queens', 'bronx', 'the bronx', 'staten island', 'long island city', 'astoria',
  'flushing', 'jamaica', 'ridgewood', 'jackson heights', 'forest hills', 'sunnyside',
]);

export function formatAddress(address: string | null | undefined): string {
  if (!address) return '';
  const parts = address.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return '';

  const withoutCountry = parts.length > 1 && COUNTRIES.has(parts[parts.length - 1].toLowerCase())
    ? parts.slice(0, -1)
    : parts;

  const state = withoutCountry[withoutCountry.length - 1];
  const locality = withoutCountry.length >= 2 ? withoutCountry[withoutCountry.length - 2].toLowerCase() : '';
  const inNyc = withoutCountry.length >= 2 && NY_STATE.test(state)
    && (NYC_CITY.has(locality) || NYC_BOROUGHS.has(locality));
  if (!inNyc) return withoutCountry.join(', ');

  const dropLocality = NYC_CITY.has(locality);
  const kept = withoutCountry.slice(0, dropLocality ? -2 : -1);
  // Never return nothing: an address that was only "New York, NY" keeps its first part.
  return (kept.length > 0 ? kept : withoutCountry.slice(0, 1)).join(', ');
}
