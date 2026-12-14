import { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { CATEGORY_META, type Category } from '../../lib/categories';
import { CategoryMark } from '../../design/CategoryMark';
import { Bead, Knot, ThreadRow } from '../../design/Thread';
import { Text } from '../../design/primitives';
import { makeStyles, useTheme } from '../../design/theme';
import { BEAD, KNOT, SPACE } from '../../design/tokens';
import type { RankedPlace } from './topFive';

/** Instagram Story is 1080×1920: the card is laid out at a ninth of that and captured at 4×. */
export const CARD_WIDTH = 270;
export const CARD_HEIGHT = 480;
export const CARD_EXPORT = { width: 1080, height: 1920 } as const;

const RAIL = BEAD.hero;
const MARK = 16;

interface BeadStringCardProps {
  places: RankedPlace[];
  category: Category;
  /** Your handle, for the knot signature ("@handle on filo"). */
  name: string;
}

/**
 * Your top five in one category as red beads on a vertical string
 * (research §3 #6): Mona Sans numerals, ink names, and your knot and
 * "@handle on filo" as the signature. It's yours, so the beads and string are red.
 */
export const BeadStringCard = forwardRef<View, BeadStringCardProps>(function BeadStringCard({ places, category, name }, ref) {
  const s = useStyles();
  const { colors } = useTheme();
  const meta = CATEGORY_META[category];
  return (
    <View ref={ref} collapsable={false} style={s.card}
      accessible accessibilityLabel={`Your top ${places.length} ${meta.plural}: ${places.map((p) => `${p.position}, ${p.name}`).join('. ')}`}>
      <View style={s.head}>
        <CategoryMark category={category} size={MARK} color={colors.ink} />
        <Text variant="label">My top {places.length} {meta.plural}</Text>
      </View>

      <View style={s.string}>
        {places.map((p, i) => (
          <ThreadRow key={p.placeId} knot={<Bead n={p.position} size={RAIL} />} railWidth={RAIL}
            isFirst={i === 0} isLast={i === places.length - 1} style={s.row}>
            <View style={s.nameCell}>
              <Text variant="heading" numberOfLines={2}>{p.name}</Text>
            </View>
          </ThreadRow>
        ))}
      </View>

      <View style={s.sign}>
        <Knot name={name} mine size={KNOT.strip} />
        <Text variant="body" style={s.word}>@{name.replace(/^@/, '')} on <Text variant="bodyStrong">filo</Text></Text>
      </View>
    </View>
  );
});

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    card: {
      width: CARD_WIDTH, height: CARD_HEIGHT, backgroundColor: c.surface,
      paddingHorizontal: SPACE.xl, paddingTop: SPACE.xxxl, paddingBottom: SPACE.xl, justifyContent: 'space-between',
    },
    head: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
    // Rows share the height evenly and sit flush, so the string runs unbroken bead to bead.
    string: { flex: 1, marginVertical: SPACE.lg },
    row: { flex: 1, maxHeight: CARD_HEIGHT / 6 },
    nameCell: { flex: 1, justifyContent: 'center' },
    sign: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACE.sm },
    word: { letterSpacing: 0.2 },
  }),
);
