# CommuteTimely (Android)

CommuteTimely is an Android-only React Native app that tells commuters exactly when to leave so they can arrive on time. It blends live traffic from Mapbox, weather insights from Weatherbit, and local notifications (Notifee + Firebase) to keep riders ahead of changing conditions. The UI is TypeScript-first, gesture driven, and tuned for dark-mode Android devices.

## Key capabilities

- Live traffic-aware routing via Mapbox driving-traffic profiles.
- Weather-aware buffers that expand when rain, snow, wind, or poor visibility is detected.
- Offline-aware experience that pauses fetches while still showing saved commutes.
- Local notifications that fire exactly at the calculated leave time with background-safe scheduling (Notifee + FCM skeleton).
- Animated, polished UI: Mapbox map preview, Lottie weather cards, Reanimated transitions, saved commute carousel, and countdown panels.
- Persistent state via Zustand + MMKV with quick access to saved commutes.
- Baseline unit & component tests plus Detox scaffolding for E2E automation.

## Project structure

```
android/                 Native Android project (Hermes enabled)
src/
  App.tsx                Root app shell (providers + navigation)
  navigation/            Bottom tabs + stack navigator wiring
  screens/               Home, DestinationPicker, CommuteDetails, Settings
  components/            Reusable UI (map, cards, buttons, lists, etc.)
  services/              Mapbox, Weatherbit, notifications, location helpers
  stores/                Zustand store with commute planning logic
  hooks/                 NetInfo hook for offline detection
  utils/                 Time helpers, storage adapter
  assets/animations/     Lightweight Lottie loops used in-weather cards
__tests__/               Jest unit/component tests
 e2e/                    Detox config + sample scenario
```

## Prerequisites

- Node.js ≥ 18 and npm 9+
- Android Studio + SDK Platform 34, Android NDK 26.1
- Java 17 (recommended for RN 0.74)
- Android emulator or device with USB debugging

> **No iOS artifacts** are included; this repo targets Android only.

## Mapbox & Weatherbit configuration

Tokens are embedded exactly as requested to simplify setup:

```ts
// src/services/mapbox.ts
export const MAPBOX_TOKEN =
  'pk.eyJ1IjoiY29tbXV0ZXRpbWVseSIsImEiOiJjbWUzMzUydmcwMmN1MmtzZnoycGs1ZDhhIn0.438vHnYipmUNS7JoCglyMg';

// src/services/weatherbit.ts
export const WEATHERBIT_KEY = '836afe5ccf9c46e1bc2fa3a894f676b3';
```

They are also referenced in `android/gradle.properties` (`MAPBOX_DOWNLOADS_TOKEN`) and the Android manifest metadata. For production, swap these constants to `react-native-config` variables and update `.env` (do not commit secrets).

## Firebase & notifications

- Place your `google-services.json` inside `android/app/` (the file is not checked in).
- `android/build.gradle` already applies `com.google.gms.google-services` and Notifee repositories.
- Notification helpers live in `src/services/notifications.ts` and create the `commute-channel` for leave alerts.

## Installation & running

```bash
# install JS deps
npm install

# start Metro (in its own terminal)
npm start -- --reset-cache

# launch the Android app (device/emulator must be running)
npm run android

# clean native caches if gradle gets stuck
cd android && ./gradlew clean && cd ..
```

The app assumes location permissions are granted (fine + background) and that Google Play Services are available for fused location.

## Testing

```bash
# TypeScript type checks
npm run typecheck

# Unit & component tests (Jest + Testing Library)
npm test

# Linting (eslint config from RN template)
npm run lint
```

### Detox E2E (Android)

```bash
# Build the release test binary
npm run detox:build

# Run the sample E2E scenario (requires an emulator named Pixel_6_API_33)
npm run detox:test
```

Adjust the AVD name inside `detox.config.js` if you use a different emulator.

## Feature walkthrough

- **Home**: detects current location, lets you select a destination (inline search or map-based picker), choose an arrival time, and plan the commute. Displays leave countdowns, animated weather cards, Mapbox route preview, and buffer insights. Saved commutes appear in a horizontal carousel.
- **Destination picker**: Map + search UI to preview routes before committing.
- **Commute details**: Deep-dive view with route stats, buffer rationale, and quick recalc button.
- **Settings**: Adjust default buffers, toggle background recalculations (prompts for background location), and bulk-clear saved commutes.

## Offline & resiliency

- Uses NetInfo to pause API calls and surface an offline banner.
- Weather/traffic fetch errors surface friendly copy instead of crashing.
- Notifications are rescheduled on each recompute to keep timing accurate.

## Known limitations & next steps

- Background recalculations are currently timer based while the app is active. Integrating a native WorkManager task or Notifee background events would improve reliability when the app is killed.
- Mapbox downloads use the provided public token. For production, use a secret downloads token with `downloads:read` scope.
- E2E coverage includes only a basic smoke test; expand with flows for commute planning, notification scheduling, and saved commute management.
- Lottie animations are lightweight custom JSON loops; swap in branded assets if desired.

## QA checklist

- [ ] Launch app on Android API 29 and API 34 devices
- [ ] Grant location (foreground + background) and notification permissions
- [ ] Search for a destination, set arrival time, verify leave notification is scheduled
- [ ] Toggle offline (disable network) and confirm the banner + disabled actions
- [ ] Test severe weather scenario (manually mock Weatherbit) to see buffer increase
- [ ] Run `npm run typecheck`, `npm test`, and `npm run lint`
- [ ] Build release APK via `npm run android:release`

## Troubleshooting quick hits

- **Map not rendering**: confirm the Mapbox token metadata remains in `AndroidManifest.xml` and the download token is set in `android/gradle.properties`.
- **Notifications missing**: verify `google-services.json`, ensure the notification channel exists (check Logcat for Notifee logs), and confirm the scheduled wall-clock time is in the future and timezone-correct.
- **ETA inaccurate**: make sure coordinates are sent as `[longitude, latitude]` and that the driving profile is `driving-traffic`.
- **Metro stuck**: restart with `npm start -- --reset-cache` and clear the Gradle build folder.

Enjoy the ride! 🚦
