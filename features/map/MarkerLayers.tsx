import { forwardRef, memo } from 'react';
import Mapbox from '@rnmapbox/maps';
import type { OnPressEvent } from './mapTypes';
import { useTheme } from '../../design/theme';
import { CATEGORY_TINT } from '../../design/tokens';
import type { MarkerCollection } from './mapModel';

interface Props {
  shape: MarkerCollection;
  selectedPlaceId: string | null;
  onPress: (e: OnPressEvent) => void;
}

const EMPTY: MarkerCollection = { type: 'FeatureCollection', features: [] };

/** Pin fill by category, as a Mapbox match expression. */
const TINT = [
  'match', ['get', 'category'],
  'cafe', CATEGORY_TINT.cafe,
  'food', CATEGORY_TINT.food,
  'bar', CATEGORY_TINT.bar,
  'beauty', CATEGORY_TINT.beauty,
  'experience', CATEGORY_TINT.experience,
  'retail', CATEGORY_TINT.retail,
  '#8A8A8E',
] as const;

/**
 * Pin language: colour = category. Friends' places have a white ring; your
 * places have a red ring; places you want to go are hollow (white fill,
 * category-coloured ring), matching the Been / Want buttons.
 */
const pinColor = (white: string) => ['match', ['get', 'kind'], 'mine_saved', white, TINT] as const;
const pinStroke = (thread: string, white: string) => ['match', ['get', 'kind'], 'mine_visited', thread, 'mine_saved', TINT, white] as const;
const PIN_STROKE_WIDTH = ['match', ['get', 'kind'], 'mine_saved', 3.5, 'mine_visited', 3, 2.5] as const;

/**
 * All markers are GPU-drawn Mapbox layers over ONE clustered GeoJSON source:
 * no React view per pin, so panning stays smooth with hundreds of places and
 * marker identity never churns. Selection is a filter on two extra layers,
 * so selecting a place doesn't rebuild the source.
 */
export const MarkerLayers = memo(
  forwardRef<Mapbox.ShapeSource, Props>(function MarkerLayers({ shape, selectedPlaceId, onPress }, ref) {
    const { colors, dark } = useTheme();
    const selected = selectedPlaceId ?? '__none__';
    const ring = dark ? '#0E0F11' : '#FFFFFF';

    return (
      <Mapbox.ShapeSource
        id="filo-places"
        ref={ref}
        shape={shape as GeoJSON.FeatureCollection}
        cluster
        clusterRadius={44}
        clusterMaxZoomLevel={16}
        clusterProperties={{
          mine: ['+', ['case', ['==', ['get', 'kind'], 'friend'], 0, 1]],
        }}
        onPress={onPress}
        hitbox={{ width: 28, height: 28 }}
      >
        {/* Clusters: soft white bubbles with a count; a red ring when they contain your places. */}
        <Mapbox.CircleLayer
          id="filo-clusters"
          filter={['has', 'point_count']}
          style={{
            circleColor: dark ? '#2A2B2F' : '#FFFFFF',
            circleRadius: ['step', ['get', 'point_count'], 17, 8, 20, 25, 24],
            circleStrokeWidth: ['case', ['>', ['get', 'mine'], 0], 3, 1],
            circleStrokeColor: ['case', ['>', ['get', 'mine'], 0], colors.thread, dark ? 'rgba(255,255,255,0.18)' : 'rgba(23,24,26,0.12)'],
            circlePitchAlignment: 'viewport',
          }}
        />
        <Mapbox.SymbolLayer
          id="filo-cluster-count"
          filter={['has', 'point_count']}
          style={{
            textField: ['get', 'point_count_abbreviated'],
            textSize: 13,
            textColor: colors.ink,
            textFont: ['DIN Pro Bold', 'Arial Unicode MS Bold'],
            textAllowOverlap: true,
            textPitchAlignment: 'viewport',
          }}
        />

        {/* Places: colour by category, ring by whose place it is (see pinStroke). */}
        <Mapbox.CircleLayer
          id="filo-points"
          filter={['!', ['has', 'point_count']]}
          style={{
            circleRadius: [
              'case',
              ['==', ['get', 'placeId'], selected], 11,
              ['==', ['get', 'kind'], 'friend'], ['step', ['get', 'friendCount'], 8, 2, 9, 4, 10],
              9,
            ],
            circleColor: pinColor(ring),
            circleStrokeColor: pinStroke(colors.thread, ring),
            circleStrokeWidth: PIN_STROKE_WIDTH,
            circlePitchAlignment: 'viewport',
          }}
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
            textHaloColor: dark ? 'rgba(14,15,17,0.9)' : 'rgba(255,255,255,0.95)',
            textHaloWidth: 1.4,
            textFont: ['DIN Pro Medium', 'Arial Unicode MS Regular'],
            textOptional: true,
            textPitchAlignment: 'viewport',
          }}
        />
      </Mapbox.ShapeSource>
    );
  }),
);

/**
 * The selected place drawn from its own UNclustered source above
 * everything, so selection stays visible even when its neighbours (e.g.
 * three Joe Coffees on one block) are still clustered.
 */
export const SelectedMarker = memo(function SelectedMarker({ shape, selectedPlaceId }: { shape: MarkerCollection; selectedPlaceId: string | null }) {
  const { colors, dark } = useTheme();
  const feature = selectedPlaceId ? shape.features.find((f) => f.properties.placeId === selectedPlaceId) : undefined;
  const ring = dark ? '#0E0F11' : '#FFFFFF';
  return (
    <Mapbox.ShapeSource id="filo-selected" shape={(feature ? { type: 'FeatureCollection', features: [feature] } : EMPTY) as GeoJSON.FeatureCollection}>
      <Mapbox.CircleLayer id="filo-selected-halo" style={{ circleRadius: 22, circleColor: dark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.7)', circleStrokeWidth: 1, circleStrokeColor: dark ? 'rgba(255,255,255,0.3)' : 'rgba(23,24,26,0.12)', circlePitchAlignment: 'viewport' }} />
      <Mapbox.CircleLayer
        id="filo-selected-point"
        aboveLayerID="filo-selected-halo"
        style={{
          circleRadius: 12,
          circleColor: pinColor(ring),
          circleStrokeColor: pinStroke(colors.thread, ring),
          circleStrokeWidth: PIN_STROKE_WIDTH,
          circlePitchAlignment: 'viewport',
        }}
      />
    </Mapbox.ShapeSource>
  );
});
