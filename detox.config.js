/**
 * Detox configuration for Android E2E testing.
 */
module.exports = {
  testRunner: {
    args: {
      $0: 'jest',
      config: 'e2e/jest-e2e.config.js',
    },
    jest: {
      setupTimeout: 120000,
    },
  },
  apps: {
    'android.emu.release': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/release/app-release.apk',
      build:
        'cd android && ./gradlew assembleRelease assembleAndroidTest -DtestBuildType=release',
    },
  },
  devices: {
    emulator: {
      type: 'android.emulator',
      device: {
        avdName: 'Pixel_6_API_33',
      },
    },
  },
  configurations: {
    'android.emu.release': {
      device: 'emulator',
      app: 'android.emu.release',
    },
  },
};
