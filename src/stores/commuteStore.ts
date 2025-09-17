import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import {formatISO} from 'date-fns';
import {mmkvJSONStorage} from '../utils/storage';
import {
  calculateLeaveTime,
  formatClockTime,
  formatDuration,
  isLeaveTimePassed,
} from '../utils/time';
import {
  getRouteWithTraffic,
  reverseGeocode,
  asRouteSummary,
} from '../services/mapbox';
import {getWeatherForPoint, toWeatherSummary} from '../services/weatherbit';
import {
  cancelNotification,
  scheduleLeaveNotification,
} from '../services/notifications';
import {getCurrentPosition, toCoordinates} from '../services/location';
import type {
  CommutePlan,
  LocationPoint,
  PlaceSuggestion,
  WeatherSummary,
} from '../types';

interface SavedCommute {
  id: string;
  label: string;
  destination: PlaceSuggestion;
  preferredArrivalIso: string;
  lastLeaveIso?: string;
  bufferMinutes: number;
}

type PlannerStatus = 'idle' | 'locating' | 'routing' | 'ready' | 'error';

interface CommuteState {
  status: PlannerStatus;
  currentLocation?: LocationPoint;
  locationLabel?: string;
  destination?: PlaceSuggestion;
  arrivalTimeIso?: string;
  plan?: CommutePlan;
  weather?: WeatherSummary;
  routeSummary?: {
    distanceText: string;
    etaText: string;
  };
  bufferMinutes: number;
  savedCommutes: SavedCommute[];
  error?: string;
  lastNotificationId?: string;
  actions: {
    bootstrap: () => Promise<void>;
    setDestination: (destination: PlaceSuggestion) => void;
    setArrivalTimeIso: (iso: string) => void;
    setBufferMinutes: (minutes: number) => void;
    createPlan: () => Promise<void>;
    clearPlan: () => void;
    addSavedCommute: (label: string) => void;
    deleteSavedCommute: (id: string) => void;
    loadSavedCommute: (id: string) => Promise<void>;
    acknowledgeError: () => void;
  };
}

function computeBufferFromWeather(
  weather?: WeatherSummary,
  baseMinutes = 5,
): number {
  if (!weather) {
    return baseMinutes;
  }
  if (weather.severity === 'severe') {
    return baseMinutes + 20;
  }
  if (weather.severity === 'moderate') {
    return baseMinutes + 10;
  }
  return baseMinutes;
}

const useCommuteStore = create<CommuteState>()(
  persist(
    (set, get) => ({
      status: 'idle',
      bufferMinutes: 5,
      savedCommutes: [],
      actions: {
        bootstrap: async () => {
          try {
            set({status: 'locating', error: undefined});
            const point = await getCurrentPosition();
            const coords = toCoordinates(point);
            const label = await reverseGeocode(coords).catch(() => undefined);
            set({
              currentLocation: point,
              locationLabel: label,
              status: 'idle',
            });
          } catch (error) {
            set({status: 'error', error: (error as Error).message});
          }
        },
        setDestination: destination => {
          set({destination, plan: undefined});
        },
        setArrivalTimeIso: iso => {
          set({arrivalTimeIso: iso, plan: undefined});
        },
        setBufferMinutes: minutes => {
          set({bufferMinutes: minutes});
        },
        createPlan: async () => {
          const state = get();
          const {destination, arrivalTimeIso, currentLocation, bufferMinutes} =
            state;

          if (!destination) {
            set({error: 'Choose a destination first.'});
            return;
          }
          if (!arrivalTimeIso) {
            set({error: 'Select a desired arrival time.'});
            return;
          }

          try {
            set({status: 'routing', error: undefined});
            const originPoint = currentLocation ?? (await getCurrentPosition());
            const origin = toCoordinates(originPoint);
            const routing = await getRouteWithTraffic(
              origin,
              destination.coordinates,
            );
            const firstRoute = routing.routes?.[0];
            if (!firstRoute) {
              throw new Error('No routes available for that commute.');
            }
            const routeSummary = asRouteSummary(firstRoute);
            const weatherResp = await getWeatherForPoint(
              destination.coordinates[1],
              destination.coordinates[0],
            );
            const weather = toWeatherSummary(weatherResp);
            const adjustedBuffer = computeBufferFromWeather(
              weather,
              bufferMinutes,
            );
            const leaveTime = calculateLeaveTime(
              arrivalTimeIso,
              routeSummary.durationSeconds,
              adjustedBuffer,
            );
            const leaveTimeIso = formatISO(leaveTime);
            const plan: CommutePlan = {
              destination,
              origin,
              arrivalTimeIso,
              etaSeconds: routeSummary.durationSeconds,
              bufferMinutes: adjustedBuffer,
              leaveTimeIso,
              routeCoordinates: firstRoute.geometry.coordinates,
              weatherSummary: weather,
              trafficSummary: routeSummary.congestion,
            };
            if (state.lastNotificationId) {
              await cancelNotification(state.lastNotificationId).catch(
                () => undefined,
              );
            }
            const notificationId = `leave-${destination.id}`;
            if (isLeaveTimePassed(leaveTime)) {
              await scheduleLeaveNotification({
                id: notificationId,
                fireDate: new Date(Date.now() + 5000),
                title: 'Leave now to stay on time',
                message: `Traffic is heavy. Head out immediately for ${destination.name}.`,
              });
            } else {
              await scheduleLeaveNotification({
                id: notificationId,
                fireDate: leaveTime,
                title: 'Time to leave',
                message: `Leave by ${formatClockTime(
                  leaveTime,
                )} to arrive by ${formatClockTime(arrivalTimeIso)}.`,
              });
            }

            set({
              plan,
              weather,
              routeSummary: {
                distanceText: formatDistance(routeSummary.distanceMeters),
                etaText: formatDuration(routeSummary.durationSeconds),
              },
              currentLocation: originPoint,
              status: 'ready',
              lastNotificationId: notificationId,
            });
          } catch (error) {
            set({status: 'error', error: (error as Error).message});
          }
        },
        clearPlan: () => {
          set({plan: undefined, status: 'idle'});
        },
        addSavedCommute: label => {
          const state = get();
          if (!state.plan) {
            set({error: 'Create a plan before saving.'});
            return;
          }
          const newSaved: SavedCommute = {
            id: `${state.plan.destination.id}-${Date.now()}`,
            label,
            destination: state.plan.destination,
            preferredArrivalIso: state.plan.arrivalTimeIso,
            lastLeaveIso: state.plan.leaveTimeIso,
            bufferMinutes: state.plan.bufferMinutes,
          };
          set({savedCommutes: [...state.savedCommutes, newSaved]});
        },
        deleteSavedCommute: id => {
          const current = get().savedCommutes;
          set({savedCommutes: current.filter(item => item.id !== id)});
        },
        loadSavedCommute: async id => {
          const commute = get().savedCommutes.find(item => item.id === id);
          if (!commute) {
            return;
          }
          set({
            destination: commute.destination,
            arrivalTimeIso: commute.preferredArrivalIso,
            bufferMinutes: commute.bufferMinutes,
          });
          await get().actions.createPlan();
        },
        acknowledgeError: () => set({error: undefined, status: 'idle'}),
      },
    }),
    {
      name: 'commute-store',
      storage: createJSONStorage(() => mmkvJSONStorage),
      partialize: ({savedCommutes, bufferMinutes}) => ({
        savedCommutes,
        bufferMinutes,
      }),
    },
  ),
);

function formatDistance(distanceMeters: number): string {
  const km = distanceMeters / 1000;
  if (km < 1) {
    return `${distanceMeters.toFixed(0)} m`;
  }
  return `${km.toFixed(1)} km`;
}

export default useCommuteStore;
