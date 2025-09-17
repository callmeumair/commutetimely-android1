import MapboxGL from '@rnmapbox/maps';
import axios from 'axios';
import type {Coordinates, PlaceSuggestion, RouteSummary} from '../types';

export const MAPBOX_TOKEN =
  'pk.eyJ1IjoiY29tbXV0ZXRpbWVseSIsImEiOiJjbWUzMzUydmcwMmN1MmtzZnoycGs1ZDhhIn0.438vHnYipmUNS7JoCglyMg';

MapboxGL.setAccessToken(MAPBOX_TOKEN);
MapboxGL.setTelemetryEnabled(false);

const MAPBOX_DIRECTIONS_URL =
  'https://api.mapbox.com/directions/v5/mapbox/driving-traffic';
const MAPBOX_GEOCODING_URL =
  'https://api.mapbox.com/geocoding/v5/mapbox.places';

export interface DirectionsResponse {
  routes: Array<{
    distance: number;
    duration: number;
    geometry: {
      coordinates: Coordinates[];
      type: 'LineString';
    };
    legs: Array<{duration: number; distance: number}>;
    summary: string;
    weight: number;
  }>;
}

export async function getRouteWithTraffic(
  origin: Coordinates,
  destination: Coordinates,
): Promise<DirectionsResponse> {
  const url = `${MAPBOX_DIRECTIONS_URL}/${origin[0]},${origin[1]};${destination[0]},${destination[1]}`;
  const params = {
    geometries: 'geojson',
    overview: 'full',
    annotations: 'duration,distance,speed,congestion',
    access_token: MAPBOX_TOKEN,
    alternatives: 'true',
  } as const;

  const res = await axios.get<DirectionsResponse>(url, {params});
  return res.data;
}

export async function searchPlaces(
  query: string,
  proximity?: Coordinates,
): Promise<PlaceSuggestion[]> {
  if (!query) {
    return [];
  }

  const url = `${MAPBOX_GEOCODING_URL}/${encodeURIComponent(query)}.json`;
  const params: Record<string, string> = {
    access_token: MAPBOX_TOKEN,
    autocomplete: 'true',
    limit: '6',
    language: 'en',
    types: 'address,poi,place',
  };

  if (proximity) {
    params.proximity = `${proximity[0]},${proximity[1]}`;
  }

  const res = await axios.get(url, {params});

  return res.data.features.map((feature: any) => ({
    id: feature.id,
    name: feature.text,
    address: feature.place_name,
    coordinates: feature.geometry.coordinates,
  }));
}

export async function reverseGeocode(
  point: Coordinates,
): Promise<string | undefined> {
  const url = `${MAPBOX_GEOCODING_URL}/${point[0]},${point[1]}.json`;
  const params = {
    access_token: MAPBOX_TOKEN,
    limit: 1,
  } as const;
  const res = await axios.get(url, {params});
  const first = res.data.features?.[0];
  return first?.place_name;
}

export function asRouteSummary(
  route: DirectionsResponse['routes'][number],
): RouteSummary {
  return {
    distanceMeters: route.distance,
    durationSeconds: route.duration,
    congestion: route.summary,
  };
}
