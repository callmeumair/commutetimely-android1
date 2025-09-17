import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import Animated, {FadeInUp} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import useCommuteStore from '../stores/commuteStore';
import {CommuteMap} from '../components/CommuteMap';
import {WeatherCard} from '../components/WeatherCard';
import {RouteOverview} from '../components/RouteOverview';
import {formatClockTime, formatDuration} from '../utils/time';
import {PrimaryButton} from '../components/PrimaryButton';

function CommuteDetails() {
  const {plan, routeSummary, actions} = useCommuteStore(state => ({
    plan: state.plan,
    routeSummary: state.routeSummary,
    actions: state.actions,
  }));

  if (!plan) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>No commute planned</Text>
        <Text style={styles.emptyMessage}>
          Head back and plan your route to see the details here.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeInUp.springify()}>
        <Text style={styles.heading}>{plan.destination.name}</Text>
        <Text style={styles.subheading}>{plan.destination.address}</Text>
      </Animated.View>
      <CommuteMap
        origin={plan.origin}
        destination={plan.destination.coordinates}
        routeCoordinates={plan.routeCoordinates}
      />
      <RouteOverview
        etaText={routeSummary?.etaText ?? formatDuration(plan.etaSeconds)}
        distanceText={routeSummary?.distanceText}
        bufferMinutes={plan.bufferMinutes}
      />
      <View style={styles.infoRow}>
        <Icon name="clock-check-outline" size={22} color="#64B5F6" />
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>
            Leave at {formatClockTime(plan.leaveTimeIso)}
          </Text>
          <Text style={styles.infoSubtitle}>
            Arrive by {formatClockTime(plan.arrivalTimeIso)} after about{' '}
            {formatDuration(plan.etaSeconds)} of travel.
          </Text>
        </View>
      </View>
      <View style={styles.infoRow}>
        <Icon name="shield-alert-outline" size={22} color="#FFB74D" />
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Buffer applied</Text>
          <Text style={styles.infoSubtitle}>
            We added {plan.bufferMinutes} minutes of buffer based on current
            weather and live traffic conditions.
          </Text>
        </View>
      </View>
      <WeatherCard weather={plan.weatherSummary} />
      <PrimaryButton
        label="Recalculate"
        onPress={actions.createPlan}
        style={styles.recalculate}
      />
    </ScrollView>
  );
}

export default CommuteDetails;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0F1528',
  },
  content: {
    padding: 20,
    paddingBottom: 80,
  },
  heading: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subheading: {
    color: '#9FA6C0',
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(26,33,56,0.95)',
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  infoSubtitle: {
    color: '#9FA6C0',
    fontSize: 13,
    lineHeight: 18,
  },
  recalculate: {
    marginTop: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#0F1528',
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
  emptyMessage: {
    color: '#9FA6C0',
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
});
