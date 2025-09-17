import Geolocation, {
  GeoError,
  GeoOptions,
} from 'react-native-geolocation-service';
import {PermissionsAndroid, Platform} from 'react-native';
import type {Coordinates, LocationPoint} from '../types';

const highAccuracyOptions: GeoOptions = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 5000,
};

export async function requestLocationPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return false;
  }

  const fineGranted = await PermissionsAndroid.check(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
  );

  if (fineGranted) {
    return true;
  }

  const result = await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
  ]);

  return Object.values(result).every(
    status => status === PermissionsAndroid.RESULTS.GRANTED,
  );
}

export async function requestBackgroundLocationPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return false;
  }

  const backgroundPerm =
    PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION;
  const has = await PermissionsAndroid.check(backgroundPerm);
  if (has) {
    return true;
  }

  const status = await PermissionsAndroid.request(backgroundPerm);
  return status === PermissionsAndroid.RESULTS.GRANTED;
}

export async function getCurrentPosition(): Promise<LocationPoint> {
  const hasPermission = await requestLocationPermission();

  if (!hasPermission) {
    throw new Error('Location permission is required to plan commutes.');
  }

  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          timestamp: position.timestamp,
          accuracy: position.coords.accuracy,
        });
      },
      (error: GeoError) => {
        reject(new Error(error.message));
      },
      highAccuracyOptions,
    );
  });
}

export function toCoordinates(point: LocationPoint): Coordinates {
  return [point.longitude, point.latitude];
}
