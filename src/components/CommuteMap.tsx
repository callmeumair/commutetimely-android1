import React, {useMemo} from 'react';
import {StyleSheet, View} from 'react-native';
import MapboxGL from '@rnmapbox/maps';
import type {FeatureCollection, LineString} from 'geojson';
import type {Coordinates} from '../types';

interface Props {
  origin?: Coordinates;
  destination?: Coordinates;
  routeCoordinates?: Coordinates[];
}

MapboxGL.setConnected(true);

export function CommuteMap({origin, destination, routeCoordinates}: Props) {
  const featureCollection =
    useMemo<FeatureCollection<LineString> | null>(() => {
      if (!routeCoordinates?.length) {
        return null;
      }
      return {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: [...routeCoordinates],
            },
            properties: {},
          },
        ],
      };
    }, [routeCoordinates]);

  const center = origin ?? destination ?? [-73.985664, 40.748514];
  const zoomLevel = routeCoordinates?.length ? 12 : 10;

  return (
    <View style={styles.container}>
      <MapboxGL.MapView style={styles.map} styleURL={MapboxGL.StyleURL.Dark}>
        <MapboxGL.Camera
          zoomLevel={zoomLevel}
          centerCoordinate={center}
          animationMode="flyTo"
          animationDuration={1200}
        />
        {featureCollection ? (
          <MapboxGL.ShapeSource id="route" shape={featureCollection}>
            <MapboxGL.LineLayer id="routeLine" style={lineStyle} />
          </MapboxGL.ShapeSource>
        ) : null}
        {origin ? (
          <MapboxGL.PointAnnotation id="origin" coordinate={origin}>
            <View style={[styles.marker, styles.originMarker]} />
          </MapboxGL.PointAnnotation>
        ) : null}
        {destination ? (
          <MapboxGL.PointAnnotation id="destination" coordinate={destination}>
            <View style={[styles.marker, styles.destinationMarker]} />
          </MapboxGL.PointAnnotation>
        ) : null}
      </MapboxGL.MapView>
    </View>
  );
}

const lineStyle = {
  lineColor: '#64B5F6',
  lineWidth: 4,
  lineCap: 'round',
  lineJoin: 'round',
  lineGradient: [
    'interpolate',
    ['linear'],
    ['line-progress'],
    0,
    '#64B5F6',
    1,
    '#1A73E8',
  ],
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#111625',
    marginBottom: 16,
  },
  map: {
    height: 220,
  },
  marker: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  originMarker: {
    backgroundColor: '#66BB6A',
  },
  destinationMarker: {
    backgroundColor: '#EF5350',
  },
});
