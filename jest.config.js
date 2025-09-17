module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|react-native|react-native-gesture-handler|react-native-reanimated|@react-navigation|@react-native-community|@react-native-firebase|@notifee|@rnmapbox)/)',
  ],
  testEnvironment: 'node',
};
