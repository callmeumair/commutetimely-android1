import React, {useCallback, useEffect} from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {FadeInUp} from 'react-native-reanimated';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import useCommuteStore from '../stores/commuteStore';
import {HomeStackParamList} from '../navigation';
import {DestinationSearchInput} from '../components/DestinationSearchInput';
import {ArrivalTimePicker} from '../components/ArrivalTimePicker';
import {PrimaryButton} from '../components/PrimaryButton';
import {CommuteMap} from '../components/CommuteMap';
import {LeaveCountdown} from '../components/LeaveCountdown';
import {WeatherCard} from '../components/WeatherCard';
import {RouteOverview} from '../components/RouteOverview';
import {SavedCommutesList} from '../components/SavedCommutesList';
import {OfflineBanner} from '../components/OfflineBanner';
import {useNetStatus} from '../hooks/useNetStatus';
import {palette} from '../theme/colors';

function HomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
  const {isOnline} = useNetStatus();
  const {
    status,
    currentLocation,
    locationLabel,
    destination,
    arrivalTimeIso,
    plan,
    routeSummary,
    savedCommutes,
    error,
    actions,
  } = useCommuteStore(
    ({
      status: st,
      currentLocation: loc,
      locationLabel: label,
      destination: dest,
      arrivalTimeIso: arrival,
      plan: commutePlan,
      routeSummary: summary,
      savedCommutes: saved,
      error: err,
      actions: act,
    }) => ({
      status: st,
      currentLocation: loc,
      locationLabel: label,
      destination: dest,
      arrivalTimeIso: arrival,
      plan: commutePlan,
      routeSummary: summary,
      savedCommutes: saved,
      error: err,
      actions: act,
    }),
  );

  useEffect(() => {
    actions.bootstrap();
  }, [actions]);

  useEffect(() => {
    if (error) {
      console.warn('Planner error', error);
    }
  }, [error]);

  useEffect(() => {
    if (!plan || !isOnline) {
      return;
    }
    const interval = setInterval(() => {
      actions.createPlan();
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [plan, isOnline, actions]);

  const handleDestinationSelect = useCallback(
    () => navigation.navigate('DestinationPicker'),
    [navigation],
  );

  const handlePlanCommute = useCallback(() => {
    actions.createPlan();
  }, [actions]);

  const handleSaveCommute = useCallback(() => {
    actions.addSavedCommute(destination?.name ?? 'Favorite commute');
  }, [actions, destination]);

  const handleSelectSaved = useCallback(
    (id: string) => {
      actions.loadSavedCommute(id);
    },
    [actions],
  );

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInUp.springify()}>
          <Text style={styles.title}>Commute Timely</Text>
          <Text style={styles.subtitle}>
            We will ping you the precise moment to leave.
          </Text>
        </Animated.View>
        {!isOnline ? <OfflineBanner /> : null}
        <View style={styles.cardish}>
          <Text style={styles.sectionHeading}>You're currently near</Text>
          <Text style={styles.locationText}>
            {locationLabel ?? 'Locating...'}
          </Text>
          {currentLocation ? (
            <Text style={styles.locationMeta}>
              {currentLocation.latitude.toFixed(4)}° N ·{' '}
              {currentLocation.longitude.toFixed(4)}° E
            </Text>
          ) : null}
        </View>
        <TouchableOpacity
          style={styles.destinationSelector}
          onPress={handleDestinationSelect}>
          <Text style={styles.destinationLabel}>Destination</Text>
          <Text style={styles.destinationValue} numberOfLines={1}>
            {destination?.name ?? 'Tap to pick where you are heading'}
          </Text>
        </TouchableOpacity>
        <DestinationSearchInline
          disabled={!isOnline}
          proximity={
            currentLocation
              ? [currentLocation.longitude, currentLocation.latitude]
              : undefined
          }
        />
        <ArrivalTimePicker
          valueIso={arrivalTimeIso}
          onChange={actions.setArrivalTimeIso}
        />
        <PrimaryButton
          label={status === 'routing' ? 'Calculating...' : 'Plan my commute'}
          onPress={handlePlanCommute}
          disabled={!isOnline || status === 'routing'}
          style={styles.planButton}
        />
        <SavedCommutesList
          savedCommutes={savedCommutes}
          onSelect={handleSelectSaved}
          onDelete={actions.deleteSavedCommute}
        />
        {plan ? (
          <View>
            <LeaveCountdown
              leaveTimeIso={plan.leaveTimeIso}
              arrivalTimeIso={plan.arrivalTimeIso}
            />
            <CommuteMap
              origin={plan.origin}
              destination={plan.destination.coordinates}
              routeCoordinates={plan.routeCoordinates}
            />
            <RouteOverview
              etaText={routeSummary?.etaText}
              distanceText={routeSummary?.distanceText}
              bufferMinutes={plan.bufferMinutes}
            />
            <WeatherCard weather={plan.weatherSummary} />
            <PrimaryButton label="Save commute" onPress={handleSaveCommute} />
            <PrimaryButton
              label="View details"
              onPress={() => navigation.navigate('CommuteDetails')}
              style={styles.secondaryButton}
            />
          </View>
        ) : null}
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>We hit a snag</Text>
            <Text style={styles.errorMessage}>{error}</Text>
            <PrimaryButton label="Dismiss" onPress={actions.acknowledgeError} />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function DestinationSearchInline({
  proximity,
  disabled,
}: {
  proximity?: [number, number];
  disabled?: boolean;
}) {
  const actions = useCommuteStore(state => state.actions);
  return (
    <DestinationSearchInput
      proximity={proximity}
      onSelect={actions.setDestination}
      placeholder="Search for destination"
      disabled={disabled}
    />
  );
}

export default HomeScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    padding: 20,
    paddingBottom: 80,
  },
  title: {
    color: palette.text,
    fontSize: 32,
    fontWeight: '700',
  },
  subtitle: {
    color: palette.textSecondary,
    fontSize: 15,
    marginTop: 4,
  },
  cardish: {
    marginTop: 24,
    padding: 16,
    backgroundColor: palette.surface,
    borderRadius: 16,
  },
  sectionHeading: {
    color: palette.textSecondary,
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 1,
  },
  locationText: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 10,
  },
  locationMeta: {
    color: palette.textSecondary,
    marginTop: 4,
  },
  destinationSelector: {
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    backgroundColor: palette.surfaceAlt,
  },
  destinationLabel: {
    color: palette.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  destinationValue: {
    color: palette.text,
    fontSize: 18,
    marginTop: 8,
  },
  planButton: {
    marginTop: 24,
  },
  secondaryButton: {
    marginTop: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  errorBox: {
    marginTop: 24,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#3C1D1D',
  },
  errorTitle: {
    color: '#FFD2D2',
    fontWeight: '700',
    marginBottom: 8,
  },
  errorMessage: {
    color: '#FFB4B4',
    marginBottom: 12,
  },
});
