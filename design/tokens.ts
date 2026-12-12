import { Platform, TextStyle } from 'react-native';

/**
 * Filo 2.0 design tokens — "city glass".
 *
 * The map is the canvas; chrome floats above it as glass. Surfaces are clean
 * off-white (not beige) or near-black, type is charcoal, and the red thread
 * is reserved for your own marks: your relationship to a place, your rank, and
 * the one primary action on a screen. Filters and navigation stay in ink.
 */

export const THREAD = '#D8423A';

export interface ColorScheme {
  /** App background behind non-map screens. */
  bg: string;
  /** Opaque card / sheet surface (also the Reduce-Transparency fallback). */
  surface: string;
  /** Slightly recessed surface (inputs, grouped rows). */
  surfaceSunk: string;
  ink: string;
  inkSecondary: string;
  inkTertiary: string;
  hairline: string;
  /** The red thread. */
  thread: string;
  /** Thread at low alpha — selected chip fills, halos. */
  threadSoft: string;
  /** Text/icons placed on the thread color. */
  onThread: string;
  /** Tint layered into blur fallback glass. */
  glassTint: string;
  /** Top-edge specular highlight on fallback glass. */
  glassEdge: string;
  /** Map marker inks. */
  pinFriend: string;
  pinCluster: string;
  success: string;
  danger: string;
  scrim: string;
}

export const LIGHT: ColorScheme = {
  bg: '#F6F6F4',
  surface: '#FFFFFF',
  surfaceSunk: '#EFEFEC',
  ink: '#17181A',
  inkSecondary: 'rgba(23,24,26,0.72)',
  inkTertiary: 'rgba(23,24,26,0.60)',
  hairline: 'rgba(23,24,26,0.10)',
  thread: THREAD,
  threadSoft: 'rgba(216,66,58,0.12)',
  onThread: '#FFFFFF',
  glassTint: 'rgba(255,255,255,0.55)',
  glassEdge: 'rgba(255,255,255,0.85)',
  pinFriend: '#2B2D31',
  pinCluster: '#17181A',
  success: '#2F7D5B',
  danger: '#C2362F',
  scrim: 'rgba(10,10,12,0.32)',
};

export const DARK: ColorScheme = {
  bg: '#0E0F11',
  surface: '#1A1B1E',
  surfaceSunk: '#232428',
  ink: '#F3F3F1',
  inkSecondary: 'rgba(243,243,241,0.74)',
  inkTertiary: 'rgba(243,243,241,0.60)',
  hairline: 'rgba(243,243,241,0.12)',
  thread: '#E5554C',
  threadSoft: 'rgba(229,85,76,0.20)',
  onThread: '#FFFFFF',
  glassTint: 'rgba(28,29,32,0.55)',
  glassEdge: 'rgba(255,255,255,0.18)',
  pinFriend: '#E8E8E6',
  pinCluster: '#F3F3F1',
  success: '#5FBF94',
  danger: '#F06A62',
  scrim: 'rgba(0,0,0,0.5)',
};

// ─── Type ──────────────────────────────────────────────────────────────
// One family everywhere: the platform face (SF Pro on iOS, Inter elsewhere).
// Hierarchy comes from size and weight: bold display sizes for titles and
// place names, regular text for everything you read.

export const FONT = {
  display: Platform.select({ ios: 'System', default: 'Inter-Bold' }) as string,
  displaySemi: Platform.select({ ios: 'System', default: 'Inter-SemiBold' }) as string,
  ui: Platform.select({ ios: 'System', default: 'Inter' }) as string,
  uiMedium: Platform.select({ ios: 'System', default: 'Inter-Medium' }) as string,
  uiSemi: Platform.select({ ios: 'System', default: 'Inter-SemiBold' }) as string,
};

type TypeRamp =
  | 'hero' | 'title' | 'placeName' | 'heading' | 'body' | 'bodyStrong'
  | 'callout' | 'label' | 'caption' | 'count';

export const TYPE: Record<TypeRamp, TextStyle> = {
  hero:       { fontFamily: FONT.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.8, fontWeight: '700' },
  title:      { fontFamily: FONT.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.6, fontWeight: '700' },
  placeName:  { fontFamily: FONT.displaySemi, fontSize: 22, lineHeight: 27, letterSpacing: -0.4, fontWeight: '600' },
  heading:    { fontFamily: FONT.uiSemi, fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body:       { fontFamily: FONT.ui, fontSize: 16, lineHeight: 22 },
  bodyStrong: { fontFamily: FONT.uiSemi, fontSize: 16, lineHeight: 22, fontWeight: '600' },
  callout:    { fontFamily: FONT.ui, fontSize: 14, lineHeight: 19 },
  label:      { fontFamily: FONT.uiMedium, fontSize: 13, lineHeight: 17, fontWeight: '500' },
  caption:    { fontFamily: FONT.ui, fontSize: 12, lineHeight: 16 },
  count:      { fontFamily: FONT.uiMedium, fontSize: 13, lineHeight: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
};

// ─── Space, shape ─────────────────────────────────────────────────────
export const SPACE = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 } as const;
export const GUTTER = 16;

/** Continuous-corner radii; glass capsules use RADIUS.capsule. */
export const RADIUS = { sm: 10, md: 16, lg: 22, xl: 30, capsule: 999 } as const;

/** Minimum interactive size (Apple HIG). */
export const HIT = 44;

// ─── Motion ───────────────────────────────────────────────────────────
// Springs are Reanimated `withSpring` configs, critically damped so simple UI
// settles without overshoot. Durations are for the reduced-motion path, which
// swaps springs for short opacity fades.
export const MOTION = {
  press: { damping: 32, stiffness: 420, mass: 0.6 },
  snappy: { damping: 32, stiffness: 300, mass: 0.8 },
  sheet: { damping: 30, stiffness: 240, mass: 0.9 },
  gentle: { damping: 30, stiffness: 160, mass: 1 },
  pressScale: 0.97,
  fadeMs: 160,
} as const;

// ─── Elevation (soft, single shadow; glass gets none on iOS 26) ───────
export const SHADOW = {
  float: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 8,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;

/** Floating dock geometry, shared so screens can clear it. */
export const DOCK = { height: 62, bottomGap: 10 } as const;

/**
 * One colour per category, used for map pins and the small pin on place
 * images. Saturated enough to tell apart on the map, never used for text.
 */
export const CATEGORY_TINT = {
  cafe: '#B5784A',
  food: '#E06A3C',
  bar: '#7A5BC7',
  beauty: '#D85F8E',
  experience: '#2C998C',
  retail: '#C7922A',
} as const;
