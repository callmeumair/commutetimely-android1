import React from 'react';
import {StyleSheet, Text} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';

export function OfflineBanner() {
  return (
    <Animated.View entering={FadeInDown.duration(200)} style={styles.container}>
      <Text style={styles.text}>
        Offline mode — updates paused until connection returns.
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#2B2F43',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  text: {
    color: '#FFC107',
    fontSize: 13,
    textAlign: 'center',
  },
});
