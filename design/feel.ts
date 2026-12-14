import * as Haptics from 'expo-haptics';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import type { Category } from '../lib/categories';

/**
 * Filo's sense of touch and sound (docs/design-language.md §11).
 *
 * Rules, after Apple's audio-haptic guidance: the cause is always obvious,
 * sound, touch and motion agree, and feedback is rare. Only four moments
 * have a feel: a bead landing in your ranking, a place threaded onto your
 * string, a knot tied, a stamp torn. Never on scroll, tabs or map pans.
 *
 * Sounds respect the silent switch (playsInSilentMode: false).
 */

const { Light, Medium, Heavy, Soft, Rigid } = Haptics.ImpactFeedbackStyle;
type Step = [Haptics.ImpactFeedbackStyle, number];

/**
 * One texture per category, all about the same strength, so the kind of
 * place is felt rather than read. [style, delay before this tap in ms].
 */
export const CATEGORY_TEXTURE: Record<Category, Step[]> = {
  cafe: [[Soft, 0], [Soft, 70]],           // a soft double tap
  food: [[Medium, 0]],                     // one round tap
  bar: [[Heavy, 0]],                       // a deeper single thud
  beauty: [[Light, 0], [Light, 45], [Light, 90]], // a quick flutter
  experience: [[Light, 0], [Medium, 90]],  // a rising two-step
  retail: [[Rigid, 0]],                    // a crisp click
};

const safe = (p: Promise<unknown>) => { p.catch(() => {}); };

function play(steps: Step[]) {
  for (const [style, delay] of steps) {
    if (delay === 0) safe(Haptics.impactAsync(style));
    else setTimeout(() => safe(Haptics.impactAsync(style)), delay);
  }
}

// ─── Sound ────────────────────────────────────────────────────────────
const BEADS = {
  high: [require('../assets/sounds/bead-high-1.wav'), require('../assets/sounds/bead-high-2.wav'), require('../assets/sounds/bead-high-3.wav'), require('../assets/sounds/bead-high-4.wav')],
  mid: [require('../assets/sounds/bead-mid-1.wav'), require('../assets/sounds/bead-mid-2.wav'), require('../assets/sounds/bead-mid-3.wav'), require('../assets/sounds/bead-mid-4.wav')],
  low: [require('../assets/sounds/bead-low-1.wav'), require('../assets/sounds/bead-low-2.wav'), require('../assets/sounds/bead-low-3.wav'), require('../assets/sounds/bead-low-4.wav')],
} as const;
const TEAR = require('../assets/sounds/tear.wav');

/** Rank 1–3 rings highest, the middle of a list a little lower, the tail lowest. */
export function pitchTier(rank: number, total: number): keyof typeof BEADS {
  if (rank <= 3) return 'high';
  return rank <= Math.ceil(total / 2) ? 'mid' : 'low';
}

let ready = false;
const players = new Map<number, AudioPlayer>();
let last = -1;

function ensureMode() {
  if (ready) return;
  ready = true;
  safe(setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }));
}

function sound(source: number) {
  try {
    ensureMode();
    let p = players.get(source);
    if (!p) { p = createAudioPlayer(source); players.set(source, p); }
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {
    // Sound is decoration: a missing audio session must never break a flow.
  }
}

/** A different recording each time, never the same one twice in a row. */
function variant(list: readonly number[]): number {
  let i = Math.floor(Math.random() * list.length);
  if (i === last) i = (i + 1) % list.length;
  last = i;
  return list[i];
}

// ─── The four moments ─────────────────────────────────────────────────
export const feel = {
  /** A bead lands in your ranking: the category's texture and a click pitched by rank. */
  land(category: Category, rank: number, total: number) {
    play(CATEGORY_TEXTURE[category]);
    sound(variant(BEADS[pitchTier(rank, total)]));
  },
  /** A place is threaded onto your string (saved). */
  thread(category: Category) {
    play(CATEGORY_TEXTURE[category]);
    sound(variant(BEADS.mid));
  },
  /** Two threads cinch into a knot (follow). One firm tap, no sound. */
  cinch() { safe(Haptics.impactAsync(Rigid)); },
  /** A stamp tears off along its perforation. */
  tear() { safe(Haptics.impactAsync(Light)); sound(TEAR); },
  /** The pulled thread goes taut: the refresh threshold. */
  taut() { safe(Haptics.selectionAsync()); },
};
