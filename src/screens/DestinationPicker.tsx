import React, {useEffect, useState} from 'react';
import {ActivityIndicator, Alert, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {HomeStackParamList} from '../navigation';
import {DestinationSearchInput} from '../components/DestinationSearchInput';
import {CommuteMap} from '../components/CommuteMap';
import {PrimaryButton} from '../components/PrimaryButton';
import {useNetStatus} from '../hooks/useNetStatus';
import useCommuteStore from '../stores/commuteStore';
import {getRouteWithTraffic} from '../services/mapbox';
import type {Coordinates, PlaceSuggestion} from '../types';

export type DestinationPickerProps = NativeStackScreenProps<
  HomeStackParamList,
  'DestinationPicker'
>;

function DestinationPicker({navigation}: DestinationPickerProps) {
  const {isOnline} = useNetStatus();
  const {currentLocation, destination, actions} = useCommuteStore(state => ({
    currentLocation: state.currentLocation,
    destination: state.destination,
    actions: state.actions,
  }));
  const [selected, setSelected] = useState<PlaceSuggestion | undefined>(
    destination,
  );
  const [routeCoordinates, setRouteCoordinates] = useState<
    Coordinates[] | undefined
  >();
  const [loadingRoute, setLoadingRoute] = useState(false);

  useEffect(() => {
    if (!selected || !currentLocation) {
      setRouteCoordinates(undefined);
      return;
    }
    let isCancelled = false;
    const fetchRoute = async () => {
      try {
        setLoadingRoute(true);
        const directions = await getRouteWithTraffic(
          [currentLocation.longitude, currentLocation.latitude],
          selected.coordinates,
        );
        if (!isCancelled) {
          setRouteCoordinates(directions.routes?.[0]?.geometry.coordinates);
        }
      } catch (error) {
        console.warn('Preview route failed', error);
        if (!isCancelled) {
          setRouteCoordinates(undefined);
        }
      } finally {
        setLoadingRoute(false);
      }
    };
    fetchRoute();
    return () => {
      isCancelled = true;
    };
  }, [selected, currentLocation]);

  const confirmSelection = () => {
    if (!selected) {
      Alert.alert('Pick a destination', 'Search for the place you want to go.');
      return;
    }
    actions.setDestination(selected);
    navigation.goBack();
  };

  return (
    <View style={styles.screen}>
      <Animated.View entering={FadeInDown.springify()} style={styles.sheet}>
        <Text style={styles.heading}>Where are you heading?</Text>
        <DestinationSearchInput
          proximity={
            currentLocation
              ? [currentLocation.longitude, currentLocation.latitude]
              : undefined
          }
          onSelect={place => setSelected(place)}
          disabled={!isOnline}
        />
        {loadingRoute ? (
          <ActivityIndicator style={styles.loader} color="#64B5F6" />
        ) : null}
        <CommuteMap
          origin={
            currentLocation
              ? [currentLocation.longitude, currentLocation.latitude]
              : undefined
          }
          destination={selected?.coordinates}
          routeCoordinates={routeCoordinates}
        />
        <PrimaryButton
          label="Use this destination"
          onPress={confirmSelection}
        />
      </Animated.View>
    </View>
  );
}

export default DestinationPicker;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 16,
    backgroundColor: '#0F1528',
  },
  sheet: {
    flex: 1,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },
  loader: {
    marginVertical: 12,
  },
});
