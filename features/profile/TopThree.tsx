import { StyleSheet, View } from 'react-native';
import { CATEGORY_META } from '../../lib/categories';
import type { RankingSummary } from '../../lib/api/rankings';
import { CategoryMark } from '../../design/CategoryMark';
import { PressableScale, Text } from '../../design/primitives';
import { makeStyles, useTheme } from '../../design/theme';
import { GUTTER, SPACE } from '../../design/tokens';

const MARK_SIZE = 18;
const NUMERAL_WIDTH = 36;

interface TopThreeProps {
  summary: RankingSummary[];
  /** Your own numerals are red; anyone else's are ink (red means yours). */
  isOwn: boolean;
  onOpen: (category: RankingSummary['category']) => void;
}

/** Top three in each category, set like a menu (docs/design-language.md §8). */
export function TopThree({ summary, isOwn, onOpen }: TopThreeProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const numeral = isOwn ? colors.thread : colors.ink;
  return (
    <View style={s.menu}>
      {summary.map((r) => {
        const meta = CATEGORY_META[r.category];
        return (
          <PressableScale key={r.category} style={s.block} onPress={() => onOpen(r.category)}
            accessibilityLabel={`${meta.short}, ${r.count} ranked. ${r.top.map((name, i) => `${i + 1}, ${name}`).join('. ')}`}
            accessibilityHint="Opens the full ranking">
            <View style={s.head}>
              <CategoryMark category={r.category} size={MARK_SIZE} color={colors.ink} />
              <Text variant="label">{meta.short}</Text>
              {r.count > r.top.length ? <Text variant="caption" tone="tertiary">of {r.count}</Text> : null}
            </View>
            {r.top.map((name, i) => (
              <View key={`${name}${i}`} style={s.line}>
                <Text variant="rank" style={[s.numeral, { color: numeral }]}>{i + 1}</Text>
                <Text variant="body" style={s.name}>{name}</Text>
              </View>
            ))}
          </PressableScale>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    menu: { paddingHorizontal: GUTTER, gap: SPACE.xl },
    block: { gap: SPACE.xxs },
    head: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginBottom: SPACE.xs },
    line: { flexDirection: 'row', alignItems: 'baseline', gap: SPACE.md },
    numeral: { width: NUMERAL_WIDTH },
    name: { flex: 1 },
  }),
);
