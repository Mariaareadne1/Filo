import { forwardRef, memo } from 'react';
import Mapbox from '@rnmapbox/maps';
import type { OnPressEvent } from './mapTypes';
import { useTheme } from '../../design/theme';
import type { ColorScheme } from '../../design/tokens';
import type { MarkerCollection, ThreadCollection } from './mapModel';
import { CROSSING_IMAGE, CrossingTwist } from './CrossingTwist';

interface Props {
  shape: MarkerCollection;
  selectedPlaceId: string | null;
  onPress: (e: OnPressEvent) => void;
}

const EMPTY: MarkerCollection = { type: 'FeatureCollection', features: [] };

/** Mapbox Standard glyphs; the same stack the cluster counts always used. */
const FONT_BOLD = ['DIN Pro Bold', 'Arial Unicode MS Bold'];
const FONT_MEDIUM = ['DIN Pro Medium', 'Arial Unicode MS Regular'];

/** 44pt tap target around every bead (beads themselves are 12–20pt). */
const HITBOX = { width: 44, height: 44 };

const IS_FRIEND = ['==', ['get', 'kind'], 'friend'] as const;
const IS_RANKED = ['>', ['get', 'rank'], 0] as const;
const IS_CROSSED = ['==', ['get', 'crossed'], 1] as const;

/**
 * Pins are beads (docs/design-language.md §2, §5). Yours: a red bead with a
 * white rank numeral when ranked. Friends': a white bead with a grey ring.
 * Category is no longer encoded in colour; whose it is, and its rank, are.
 */
const beadFill = (c: ColorScheme) => ['case', IS_FRIEND, c.surface, c.thread] as const;
const beadStroke = (c: ColorScheme) => ['case', IS_FRIEND, c.threadFriend, c.surface] as const;
const BEAD_STROKE_WIDTH = ['case', IS_FRIEND, 2, 1.5] as const;
/** Ranked beads are big enough for a numeral; unranked ones are the 12pt map dot. */
const beadRadius = (selected: string) => [
  'case',
  ['==', ['get', 'placeId'], selected], 12,
  IS_RANKED, 10,
  6,
] as const;

/**
 * Mapbox Standard lights custom layers with its own light preset, so at night
 * your red beads went near-black. Full emissive strength keeps them their real
 * colour in both themes: red means yours, day or night.
 */
const GLOW = 1;

const rankNumeralStyle = (c: ColorScheme): Mapbox.SymbolLayerStyle => ({
  textField: ['to-string', ['get', 'rank']],
  textSize: 11,
  textColor: c.onThread,
  textFont: FONT_BOLD,
  textAllowOverlap: true,
  textIgnorePlacement: true,
  textPitchAlignment: 'viewport', textEmissiveStrength: GLOW,
});

/**
 * Where your thread crosses a friend's (you both ranked it): a braid twist
 * tied onto the upper right of your bead, so the rank numeral stays legible.
 */
const CROSSING_OFFSET = [10, -10];
const crossingStyle: Mapbox.SymbolLayerStyle = {
  iconImage: CROSSING_IMAGE,
  iconOffset: CROSSING_OFFSET,
  iconAllowOverlap: true,
  iconIgnorePlacement: true,
  iconPitchAlignment: 'viewport',
  iconEmissiveStrength: GLOW,
};

/**
 * The twist is drawn once with react-native-svg and registered as a map
 * image; Mapbox then places it per feature on the GPU. Theme colours are
 * baked in, and the MapView remounts on a light/dark switch, so it re-renders.
 */
export const CrossingImage = memo(function CrossingImage() {
  const { colors } = useTheme();
  return (
    <Mapbox.Images>
      <Mapbox.Image name={CROSSING_IMAGE}>
        <CrossingTwist mine={colors.thread} friend={colors.threadFriend} surface={colors.surface} hairline={colors.hairline} />
      </Mapbox.Image>
    </Mapbox.Images>
  );
});

/**
 * All markers are GPU-drawn Mapbox layers over ONE clustered GeoJSON source:
 * no React view per pin, so panning stays smooth with hundreds of places and
 * marker identity never churns. Selection is a filter on two extra layers,
 * so selecting a place doesn't rebuild the source.
 */
export const MarkerLayers = memo(
  forwardRef<Mapbox.ShapeSource, Props>(function MarkerLayers({ shape, selectedPlaceId, onPress }, ref) {
    const { colors } = useTheme();
    const selected = selectedPlaceId ?? '__none__';

    return (
      <Mapbox.ShapeSource
        id="filo-places"
        ref={ref}
        shape={shape as GeoJSON.FeatureCollection}
        cluster
        clusterRadius={44}
        clusterMaxZoomLevel={16}
        clusterProperties={{
          mine: ['+', ['case', IS_FRIEND, 0, 1]],
        }}
        onPress={onPress}
        hitbox={HITBOX}
      >
        {/* Clusters: a white disc with an ink count; a red ring only when it holds one of yours. */}
        <Mapbox.CircleLayer
          id="filo-clusters"
          filter={['has', 'point_count']}
          style={{
            circleColor: colors.surface,
            circleRadius: ['step', ['get', 'point_count'], 17, 8, 20, 25, 24],
            circleStrokeWidth: ['case', ['>', ['get', 'mine'], 0], 3, 1],
            circleStrokeColor: ['case', ['>', ['get', 'mine'], 0], colors.thread, colors.hairline],
            circlePitchAlignment: 'viewport', circleEmissiveStrength: GLOW,
          }}
        />
        <Mapbox.SymbolLayer
          id="filo-cluster-count"
          filter={['has', 'point_count']}
          style={{
            textField: ['get', 'point_count_abbreviated'],
            textSize: 13,
            textColor: colors.ink,
            textFont: FONT_BOLD,
            textAllowOverlap: true,
            textPitchAlignment: 'viewport', textEmissiveStrength: GLOW,
          }}
        />

        {/* Beads. */}
        <Mapbox.CircleLayer
          id="filo-points"
          filter={['!', ['has', 'point_count']]}
          style={{
            circleRadius: beadRadius(selected),
            circleColor: beadFill(colors),
            circleStrokeColor: beadStroke(colors),
            circleStrokeWidth: BEAD_STROKE_WIDTH,
            circlePitchAlignment: 'viewport', circleEmissiveStrength: GLOW,
          }}
        />
        <Mapbox.SymbolLayer
          id="filo-rank"
          filter={['all', ['!', ['has', 'point_count']], IS_RANKED]}
          style={rankNumeralStyle(colors)}
        />
        <Mapbox.SymbolLayer
          id="filo-crossed"
          filter={['all', ['!', ['has', 'point_count']], IS_CROSSED]}
          style={crossingStyle}
        />

        {/* Names appear once you're close enough to read them. */}
        <Mapbox.SymbolLayer
          id="filo-labels"
          minZoomLevel={15.2}
          filter={['!', ['has', 'point_count']]}
          style={{
            textField: ['get', 'name'],
            textSize: 12,
            textOffset: [0, 1.35],
            textAnchor: 'top',
            textMaxWidth: 9,
            textColor: colors.ink,
            textHaloColor: colors.bg,
            textHaloWidth: 1.4,
            textFont: FONT_MEDIUM,
            textOptional: true,
            textPitchAlignment: 'viewport', textEmissiveStrength: GLOW,
          }}
        />
      </Mapbox.ShapeSource>
    );
  }),
);

/** Thread opacity per spec §5 ("drawn under the beads at 80% opacity"). */
const THREAD_OPACITY = 0.8;
const THREAD_WIDTH = 2;

/**
 * The thread: your ranked places in each category joined #1 → #2 → …
 * Always mounted (empty when off) so its layer order stays fixed beneath
 * the clusters and beads.
 */
export const ThreadLayer = memo(function ThreadLayer({ shape }: { shape: ThreadCollection }) {
  const { colors } = useTheme();
  return (
    <Mapbox.ShapeSource id="filo-thread" shape={shape as GeoJSON.FeatureCollection}>
      <Mapbox.LineLayer
        id="filo-thread-line"
        belowLayerID="filo-clusters"
        style={{
          lineColor: colors.thread,
          lineWidth: THREAD_WIDTH,
          lineOpacity: THREAD_OPACITY,
          lineCap: 'round',
          lineJoin: 'round',
          lineEmissiveStrength: GLOW,
        }}
      />
    </Mapbox.ShapeSource>
  );
});

/**
 * The selected place drawn from its own UNclustered source above
 * everything, so selection stays visible even when its neighbours (e.g.
 * three Joe Coffees on one block) are still clustered.
 */
export const SelectedMarker = memo(function SelectedMarker({ shape, selectedPlaceId }: { shape: MarkerCollection; selectedPlaceId: string | null }) {
  const { colors } = useTheme();
  const feature = selectedPlaceId ? shape.features.find((f) => f.properties.placeId === selectedPlaceId) : undefined;
  return (
    <Mapbox.ShapeSource id="filo-selected" shape={(feature ? { type: 'FeatureCollection', features: [feature] } : EMPTY) as GeoJSON.FeatureCollection}>
      <Mapbox.CircleLayer
        id="filo-selected-halo"
        style={{ circleRadius: 22, circleColor: colors.glassTint, circleStrokeWidth: 1, circleStrokeColor: colors.hairline, circlePitchAlignment: 'viewport', circleEmissiveStrength: GLOW }}
      />
      <Mapbox.CircleLayer
        id="filo-selected-point"
        aboveLayerID="filo-selected-halo"
        style={{
          circleRadius: 12,
          circleColor: beadFill(colors),
          circleStrokeColor: beadStroke(colors),
          circleStrokeWidth: BEAD_STROKE_WIDTH,
          circlePitchAlignment: 'viewport', circleEmissiveStrength: GLOW,
        }}
      />
      <Mapbox.SymbolLayer id="filo-selected-rank" aboveLayerID="filo-selected-point" filter={IS_RANKED} style={rankNumeralStyle(colors)} />
      <Mapbox.SymbolLayer id="filo-selected-crossed" aboveLayerID="filo-selected-rank" filter={IS_CROSSED} style={crossingStyle} />
    </Mapbox.ShapeSource>
  );
});
