export type Coordinates = [number, number]; // [longitude, latitude]

export interface PlaceSuggestion {
  id: string;
  name: string;
  address?: string;
  coordinates: Coordinates;
}

export interface CommutePlan {
  destination: PlaceSuggestion;
  origin: Coordinates;
  arrivalTimeIso: string;
  etaSeconds: number;
  bufferMinutes: number;
  leaveTimeIso: string;
  routeCoordinates: Coordinates[];
  weatherSummary?: WeatherSummary;
  trafficSummary?: string;
}

export interface WeatherSummary {
  description: string;
  temperatureC: number;
  precipitationChance?: number;
  icon?: string;
  severity?: 'normal' | 'moderate' | 'severe';
}

export interface RouteSummary {
  distanceMeters: number;
  durationSeconds: number;
  congestion?: string;
}

export interface LocationPoint {
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy?: number;
}
