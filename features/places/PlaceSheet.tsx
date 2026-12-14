import { useEffect, useMemo, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import BottomSheet, { BottomSheetBackgroundProps, BottomSheetScrollView, useBottomSheetSpringConfigs, useBottomSheetTimingConfigs } from '@gorhom/bottom-sheet';
import { Glass } from '../../design/Glass';
import { makeStyles, useTheme } from '../../design/theme';
import { MOTION, RADIUS, SPACE } from '../../design/tokens';
import { PlaceDetail } from './PlaceDetail';
import { ThreadingBead } from './ThreadingBead';
import { useSheetThreading } from './useSheetThreading';

interface Props {
  placeId: string | null;
  /** Bumped to re-open the sheet for the same place (e.g. a repeated deep link). */
  focusKey?: number;
  onClose: () => void;
}

/** The sheet's own material: glass that continues the map chrome. */
function SheetBackground({ style }: BottomSheetBackgroundProps) {
  return <Glass radius={RADIUS.xl} style={style} />;
}

/**
 * Three detents: preview (name + relationship), detail (actions, your
 * note, friends' takes), full (everything). Closed when nothing selected.
 */
export function PlaceSheet({ placeId, focusKey = 0, onClose }: Props) {
  const s = useStyles();
  const { colors, reduceMotion } = useTheme();
  const ref = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  // Detached glass card; its parent box ends above the dock (MapScreen).
  const snapPoints = useMemo(() => [168, '50%', '86%'], []);
  const spring = useBottomSheetSpringConfigs(MOTION.sheet);
  const fade = useBottomSheetTimingConfigs({ duration: 180 });
  // Threading on save: when this place becomes yours, its bead rises off the sheet onto your string.
  const sheetTop = useSharedValue(0);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const threading = useSheetThreading(placeId, sheetTop, box);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox((b) => (b.width === width && b.height === height ? b : { width, height }));
  };

  useEffect(() => {
    if (placeId) ref.current?.snapToIndex(1);
    else ref.current?.close();
  }, [placeId, focusKey]);

  return (
    <>
      <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={onLayout} />
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        onClose={onClose}
        detached
        topInset={insets.top + SPACE.sm}
        animationConfigs={reduceMotion ? fade : spring}
        animatedPosition={sheetTop}
        backgroundComponent={SheetBackground}
        handleIndicatorStyle={{ backgroundColor: colors.inkTertiary, width: SPACE.xxxl }}
        accessibilityLabel="Place details"
      >
        <BottomSheetScrollView contentContainerStyle={s.content}>
          {placeId ? <PlaceDetail placeId={placeId} onRemoved={onClose} /> : <View />}
        </BottomSheetScrollView>
      </BottomSheet>
      <ThreadingBead run={threading.run} onDone={threading.onDone} />
    </>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    content: { paddingHorizontal: SPACE.xl, paddingTop: SPACE.xs, paddingBottom: SPACE.xxxl },
  }),
);
