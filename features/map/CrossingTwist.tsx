import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { THREAD_WIDTH } from '../../design/tokens';

/** Rendered once into a Mapbox image; the map draws it on the GPU at each crossed bead. */
export const CROSSING_IMAGE = 'filo-crossing';
export const CROSSING_SIZE = 20;

interface Props {
  /** Your strand. */
  mine: string;
  /** The friend's strand. */
  friend: string;
  /** Disc behind the twist so it reads on any basemap. */
  surface: string;
  hairline: string;
}

const INSET = 4;
const SPAN = CROSSING_SIZE - INSET * 2;
const LOW = INSET + SPAN * 0.8;
const HIGH = INSET + SPAN * 0.2;
const MID = CROSSING_SIZE / 2;
const END = CROSSING_SIZE - INSET;
// Two S-curves crossing at the centre: one braid twist (docs/design-language.md §2).
const FRIEND_STRAND = `M${INSET} ${HIGH} C${MID} ${HIGH} ${MID} ${LOW} ${END} ${LOW}`;
const MY_STRAND = `M${INSET} ${LOW} C${MID} ${LOW} ${MID} ${HIGH} ${END} ${HIGH}`;

/** A braid twist: your red strand over a friend's grey strand. */
export function CrossingTwist({ mine, friend, surface, hairline }: Props) {
  return (
    <View style={[styles.disc, { backgroundColor: surface, borderColor: hairline }]}>
      <Svg width={CROSSING_SIZE} height={CROSSING_SIZE} style={StyleSheet.absoluteFill}>
        <Path d={FRIEND_STRAND} stroke={friend} strokeWidth={THREAD_WIDTH} fill="none" strokeLinecap="round" />
        <Path d={MY_STRAND} stroke={mine} strokeWidth={THREAD_WIDTH} fill="none" strokeLinecap="round" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  disc: {
    width: CROSSING_SIZE,
    height: CROSSING_SIZE,
    borderRadius: CROSSING_SIZE / 2,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});
