import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import LottieView from 'lottie-react-native';
import {WeatherSummary} from '../types';
import {Card} from './Card';

interface Props {
  weather?: WeatherSummary;
}

const weatherToAnimation: Record<string, any> = {
  normal: require('../assets/animations/weather-clear.json'),
  moderate: require('../assets/animations/weather-rain.json'),
  severe: require('../assets/animations/weather-storm.json'),
};

export function WeatherCard({weather}: Props) {
  if (!weather) {
    return null;
  }
  const severity = weather.severity ?? 'normal';
  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Weather impact</Text>
        <Text style={styles.badge}>{severityLabel(severity)}</Text>
      </View>
      <View style={styles.content}>
        <LottieView
          source={weatherToAnimation[severity]}
          autoPlay
          loop
          style={styles.animation}
        />
        <View style={styles.details}>
          <Text style={styles.description}>{weather.description}</Text>
          <Text style={styles.meta}>
            Temp {Math.round(weather.temperatureC)}°C
          </Text>
          {typeof weather.precipitationChance === 'number' ? (
            <Text style={styles.meta}>
              Humidity {weather.precipitationChance}%
            </Text>
          ) : null}
        </View>
      </View>
    </Card>
  );
}

function severityLabel(
  severity: NonNullable<WeatherSummary['severity']>,
): string {
  switch (severity) {
    case 'severe':
      return 'High impact';
    case 'moderate':
      return 'Moderate';
    default:
      return 'Clear';
  }
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
    backgroundColor: 'rgba(34, 38, 58, 0.95)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  badge: {
    color: '#FFD166',
    fontSize: 12,
    textTransform: 'uppercase',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  animation: {
    width: 64,
    height: 64,
  },
  details: {
    marginLeft: 16,
  },
  description: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 4,
  },
  meta: {
    color: '#9FA6C0',
    fontSize: 13,
  },
});
