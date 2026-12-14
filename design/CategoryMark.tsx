import Svg, { Path } from 'react-native-svg';
import type { Category } from '../lib/categories';

/**
 * Filo's own category marks: single lines on a 24×24 grid, drawn with the
 * same round-capped stroke as the thread (docs/design-language.md §3).
 * The Figma plugin (design/figma-scaffold) uses these exact paths.
 */
export const CATEGORY_PATHS: Record<Category, string> = {
  cafe: 'M5 10h11v3.5a5.5 5.5 0 0 1-5.5 5.5v0A5.5 5.5 0 0 1 5 13.5V10Z M16 11.5h1.25a2.25 2.25 0 0 1 0 4.5H16 M8.5 7.5c0-1.4 1.4-1.6 1.4-3 M12 7.5c0-1.4 1.4-1.6 1.4-3',
  food: 'M7 3.5v5.5a2 2 0 0 0 2 2v9.5 M11 3.5v5.5a2 2 0 0 1-2 2 M9 3.5v4 M16.5 20.5v-17c1.9.9 3 3.6 3 7.5h-3',
  bar: 'M4.5 6h15c0 4.1-3.4 7.5-7.5 7.5S4.5 10.1 4.5 6Z M12 13.5v6 M8.5 20h7',
  beauty: 'M8.4 8.2 19.5 17 M8.4 15.8 19.5 7 M6 10a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z M6 19a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z',
  experience: 'M3.5 7h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4V7Z M14.5 7.5v1.5 M14.5 11.25v1.5 M14.5 15v1.5',
  retail: 'M5.5 8.5h13l-1.1 11.5H6.6L5.5 8.5Z M9 8.5V7a3 3 0 0 1 6 0v1.5',
};

interface CategoryMarkProps {
  category: Category;
  size?: number;
  color: string;
}

export function CategoryMark({ category, size = 16, color }: CategoryMarkProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path d={CATEGORY_PATHS[category]} stroke={color} strokeWidth={size <= 14 ? 2.1 : 1.75}
        strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}
