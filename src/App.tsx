import React, {useEffect} from 'react';
import {Platform, StyleSheet} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import Animated, {FadeIn} from 'react-native-reanimated';
import AppNavigator from './navigation';
import {initializeNotifications} from './services/notifications';
import MapboxGL from '@rnmapbox/maps';

function App(): React.JSX.Element {
  useEffect(() => {
    const isRunningInJest = typeof jest !== 'undefined';
    if (Platform.OS === 'android' && !isRunningInJest) {
      initializeNotifications().catch(error => {
        console.warn('Notification init failed', error);
      });
    }
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <Animated.View style={styles.root} entering={FadeIn.duration(400)}>
          <AppNavigator />
        </Animated.View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

MapboxGL.setTelemetryEnabled(false);

export default App;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
