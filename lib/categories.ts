/**
 * The ONE category vocabulary shared by places, pins, rankings, filters and
 * discovery. Before Filo 2.0 places used food|bar|… while rankings used
 * cafes|bars|shops|…, so a bar ranked from the map never appeared on the
 * Rankings screen. The database now CHECKs this exact set on both tables
 * (migration 20261026000000_filo2_integrity.sql).
 */

export const CATEGORIES = ['cafe', 'food', 'bar', 'beauty', 'experience', 'retail'] as const;

export type Category = (typeof CATEGORIES)[number];

export interface CategoryMeta {
  /** Short lowercase chip/filter label. */
  short: string;
  /** Plural for headings ("your cafes."). */
  plural: string;
  /** Singular noun for sentences ("your first cafe"). */
  singular: string;
  /** Long label for detail screens. */
  label: string;
  /** SF Symbol name (iOS) used by the glass UI. */
  symbol: string;
  /** Fallback glyph where SF Symbols are unavailable. */
  glyph: string;
}

// One noun per category everywhere (docs/design-language.md §3).
export const CATEGORY_META: Record<Category, CategoryMeta> = {
  cafe:       { singular: 'cafe',        short: 'Cafes',       plural: 'cafes',        label: 'Cafe',       symbol: 'cup.and.saucer.fill', glyph: '◒' },
  food:       { singular: 'food spot',   short: 'Food',        plural: 'food spots',   label: 'Food',       symbol: 'fork.knife',          glyph: '◆' },
  bar:        { singular: 'bar',         short: 'Bars',        plural: 'bars',         label: 'Bar',        symbol: 'wineglass.fill',      glyph: '○' },
  beauty:     { singular: 'beauty spot', short: 'Beauty',      plural: 'beauty spots', label: 'Beauty',     symbol: 'scissors',            glyph: '◇' },
  experience: { singular: 'experience',  short: 'Experiences', plural: 'experiences',  label: 'Experience', symbol: 'ticket.fill',         glyph: '◈' },
  retail:     { singular: 'shop',        short: 'Shops',       plural: 'shops',        label: 'Shop',       symbol: 'bag.fill',            glyph: '◉' },
};

/** "#2 of 5 bars", singular when the list has one place ("#1 of 1 bar"). */
export function rankOf(position: number, total: number, category: Category): string {
  const meta = CATEGORY_META[category];
  return `#${position} of ${total} ${total === 1 ? meta.singular : meta.plural}`;
}

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value);
}

/**
 * Accepts any historical spelling (old discover vocab, plural, Google-ish)
 * and returns the canonical category, or null if unrecognised. Used to read
 * route params and legacy rows defensively.
 */
export function normalizeCategory(value: unknown): Category | null {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  if (isCategory(v)) return v;
  const legacy: Record<string, Category> = {
    cafes: 'cafe',
    coffee: 'cafe',
    bars: 'bar',
    shops: 'retail',
    shop: 'retail',
    experiences: 'experience',
    restaurants: 'food',
  };
  return legacy[v] ?? null;
}

/** Google Places (legacy `types`) → Filo category. Order matters: a place
 *  tagged both `cafe` and `restaurant` is a cafe; `bar`+`restaurant` a bar. */
export function categoryFromGoogleTypes(types: readonly string[]): Category {
  const has = (...t: string[]) => types.some((x) => t.includes(x));
  if (has('cafe', 'coffee_shop')) return 'cafe';
  if (has('bar', 'night_club', 'brewery', 'wine_bar', 'pub')) return 'bar';
  if (has('restaurant', 'bakery', 'meal_takeaway', 'meal_delivery', 'food')) return 'food';
  if (has('beauty_salon', 'hair_care', 'spa', 'nail_salon', 'barber_shop')) return 'beauty';
  if (has('clothing_store', 'book_store', 'shoe_store', 'jewelry_store', 'home_goods_store',
          'furniture_store', 'store', 'shopping_mall')) return 'retail';
  return 'experience';
}

/** Mapbox Search Box `poi_category_ids` → Filo category (null if the POI is
 *  outside Filo's scope, e.g. a pharmacy or bank). */
export function categoryFromMapboxIds(ids: readonly string[]): Category | null {
  const has = (...t: string[]) => ids.some((x) => t.includes(x));
  if (has('cafe', 'coffee', 'coffee_shop', 'tea_house', 'bubble_tea')) return 'cafe';
  if (has('bar', 'cocktail_bar', 'wine_bar', 'pub', 'brewery', 'nightlife', 'night_club', 'beer_bar', 'lounge')) return 'bar';
  if (has('restaurant', 'food', 'bakery', 'fast_food', 'pizza_restaurant', 'dessert_shop', 'ice_cream')) return 'food';
  if (has('nail_salon', 'hair_salon', 'barber', 'barber_shop', 'spa', 'beauty', 'cosmetics_store', 'massage')) return 'beauty';
  if (has('clothing_store', 'bookstore', 'book_store', 'shoe_store', 'jewelry_store', 'record_store',
          'gift_shop', 'furniture_store', 'thrift_store', 'antique_shop', 'shopping', 'boutique')) return 'retail';
  if (has('museum', 'art_gallery', 'gym', 'climbing_gym', 'yoga_studio', 'park', 'theater', 'cinema',
          'movie_theater', 'music_venue', 'bowling_alley', 'entertainment', 'arts_and_entertainment',
          'fitness_center', 'tourist_attraction')) return 'experience';
  return null;
}
