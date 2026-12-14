import { readFileSync } from 'fs';
import { join } from 'path';
import { CONTROL, SPACE } from '../design/tokens';
import { FOOTER_BUTTON_GAP, footerClearance } from '../features/common/layout';
import { placeIdsOf } from '../features/search/onMyMap';
import { mergeSettled } from '../features/onboarding/mergeSettled';

const ROOT = join(__dirname, '..');
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8');

/** Screens covered by the boards/social/search/onboarding/auth pass of the redesign. */
const SCREENS = [
  'features/boards/AddToBoardScreen.tsx',
  'features/boards/BoardCover.tsx',
  'features/boards/BoardEditor.tsx',
  'features/boards/BoardScreen.tsx',
  'features/boards/BoardsScreen.tsx',
  'features/social/FeedScreen.tsx',
  'features/social/FollowListScreen.tsx',
  'features/social/RequestsScreen.tsx',
  'features/search/SearchScreen.tsx',
  'features/onboarding/WelcomeStep.tsx',
  'features/onboarding/FirstPlacesStep.tsx',
  'features/onboarding/FindFriendsStep.tsx',
  'features/auth/EmailStep.tsx',
  'features/auth/OtpStep.tsx',
  'features/auth/ProfileSetupStep.tsx',
  'features/places/SaveScreen.tsx',
  'features/rankings/RankingsScreen.tsx',
];

describe('footerClearance', () => {
  test('clears one large button plus footer padding and the safe-area inset', () => {
    expect(footerClearance(34)).toBe(SPACE.md + CONTROL.lg + SPACE.md + 34);
  });

  test('stacks extra buttons with the footer gap between them', () => {
    expect(footerClearance(0, 2)).toBe(SPACE.md * 2 + CONTROL.lg * 2 + FOOTER_BUTTON_GAP);
  });

  test('treats bad input as one button and no inset', () => {
    expect(footerClearance(-10, 0)).toBe(footerClearance(0, 1));
  });
});

describe('placeIdsOf', () => {
  test('collects the place ids of your pins', () => {
    const ids = placeIdsOf([{ place_id: 'a' }, { place_id: 'b' }, { place_id: 'a' }]);
    expect([...ids].sort()).toEqual(['a', 'b']);
  });

  test('returns an empty set while pins are loading', () => {
    expect(placeIdsOf(undefined).size).toBe(0);
    expect(placeIdsOf(null).size).toBe(0);
  });
});

describe('mergeSettled', () => {
  const ok = <T>(value: T[]): PromiseSettledResult<T[]> => ({ status: 'fulfilled', value });
  const fail = (reason: unknown): PromiseSettledResult<never[]> => ({ status: 'rejected', reason });

  test('flattens every list that loaded', () => {
    expect(mergeSettled([ok([1, 2]), ok([3])])).toEqual([1, 2, 3]);
  });

  test('keeps partial results when some categories fail', () => {
    expect(mergeSettled<number>([fail(new Error('x')), ok([4])])).toEqual([4]);
  });

  test('throws when every category fails, so the screen shows an error, not an empty list', () => {
    const boom = new Error('offline');
    expect(() => mergeSettled([fail(boom), fail(new Error('later'))])).toThrow(boom);
  });

  test('returns an empty list when nothing was requested', () => {
    expect(mergeSettled([])).toEqual([]);
  });
});

describe('red means yours (docs/design-language.md §1)', () => {
  const NOT_YOURS = [
    'features/auth/OtpStep.tsx',
    'features/onboarding/WelcomeStep.tsx',
    'features/boards/BoardCover.tsx',
    'features/social/RequestsScreen.tsx',
    'features/social/FeedScreen.tsx',
    'features/social/FollowListScreen.tsx',
    'features/onboarding/FindFriendsStep.tsx',
  ];

  test.each(NOT_YOURS)('%s uses no thread red for chrome', (file) => {
    const src = read(file);
    expect(src).not.toMatch(/colors\.thread\b/);
    expect(src).not.toMatch(/threadSoft/);
    expect(src).not.toMatch(/tone=["'{]+thread/);
  });

  test('the Boards header + only shows when you already have boards', () => {
    expect(read('features/boards/BoardsScreen.tsx')).toMatch(/hasBoards \? <GlassIconButton/);
  });
});

describe('shared components', () => {
  test.each(SCREENS)('%s has no hand-rolled chevron back button', (file) => {
    expect(read(file)).not.toMatch(/name="chevron\.left"/);
  });

  test.each(SCREENS)('%s has no hand-rolled initial avatar', (file) => {
    expect(read(file)).not.toMatch(/display_name\.slice\(0, 1\)/);
  });
});

describe('voice (docs/design-language.md §9)', () => {
  test.each(SCREENS)('%s has no exclamation marks in copy', (file) => {
    expect(read(file)).not.toMatch(/[A-Za-z.]![\s'"`<]/);
  });

  test.each(SCREENS)('%s has no "restaurants" leftovers', (file) => {
    expect(read(file)).not.toMatch(/restaurants/i);
  });

  test.each(SCREENS)('%s has no off-scale layout literals', (file) => {
    const src = read(file);
    expect(src).not.toMatch(/insets\.bottom \+ 120/);
    expect(src).not.toMatch(/GUTTER \+ 4/);
    expect(src).not.toMatch(/gap: 6\b/);
    expect(src).not.toMatch(/: 999\b/);
  });
});
