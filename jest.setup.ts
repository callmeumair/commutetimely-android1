import 'react-native-gesture-handler/jestSetup';
import '@testing-library/jest-native/extend-expect';

jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');

jest.mock('@rnmapbox/maps', () => ({
  MapView: jest.fn().mockImplementation(({children}) => children ?? null),
  Camera: jest.fn().mockImplementation(() => null),
  ShapeSource: jest.fn().mockImplementation(({children}) => children ?? null),
  LineLayer: jest.fn().mockImplementation(() => null),
  PointAnnotation: jest
    .fn()
    .mockImplementation(({children}) => children ?? null),
  StyleURL: {Dark: 'mapbox://styles/mapbox/dark-v11'},
  setAccessToken: jest.fn(),
  setTelemetryEnabled: jest.fn(),
  setConnected: jest.fn(),
}));

jest.mock('@notifee/react-native', () => ({
  requestPermission: jest.fn(),
  createChannel: jest.fn(),
  createTriggerNotification: jest.fn(),
  cancelNotification: jest.fn(),
  cancelAllNotifications: jest.fn(),
  AndroidImportance: {HIGH: 4},
}));

jest.mock('@react-native-firebase/messaging', () => () => ({
  registerDeviceForRemoteMessages: jest.fn().mockResolvedValue(undefined),
  setBackgroundMessageHandler: jest.fn(),
}));

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

jest.mock('react-native-vector-icons/MaterialCommunityIcons', () => 'Icon');

jest.mock('react-native-geolocation-service', () => ({
  __esModule: true,
  default: {
    getCurrentPosition: jest.fn(success =>
      success({
        coords: {latitude: 0, longitude: 0, accuracy: 5},
        timestamp: Date.now(),
      }),
    ),
  },
}));

jest.mock('@react-native-community/netinfo', () => {
  const listeners: Array<() => void> = [];
  const state = {isConnected: true, isInternetReachable: true, type: 'wifi'};
  return {
    __esModule: true,
    default: {
      addEventListener: jest.fn(listener => {
        listener(state as any);
        listeners.push(() => listener(state as any));
        return () => {};
      }),
      fetch: jest.fn().mockResolvedValue(state),
    },
    addEventListener: jest.fn(listener => {
      listener(state as any);
      listeners.push(() => listener(state as any));
      return () => {};
    }),
    fetch: jest.fn().mockResolvedValue(state),
    NetInfoStateType: {
      unknown: 'unknown',
      wifi: 'wifi',
      none: 'none',
    },
  };
});

jest.mock('./src/services/notifications', () => ({
  initializeNotifications: jest.fn(),
  scheduleLeaveNotification: jest.fn(),
  cancelNotification: jest.fn(),
  cancelAllNotifications: jest.fn(),
}));
