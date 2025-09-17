import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Card} from './Card';

interface Props {
  etaText?: string;
  distanceText?: string;
  bufferMinutes: number;
}

export function RouteOverview({etaText, distanceText, bufferMinutes}: Props) {
  if (!etaText && !distanceText) {
    return null;
  }
  return (
    <Card style={styles.card}>
      <Text style={styles.heading}>Commute summary</Text>
      <View style={styles.row}>
        <Icon name="navigation-variant" size={20} color="#64B5F6" />
        <Text style={styles.value}>{etaText ?? '—'}</Text>
        <Text style={[styles.label, styles.trailing]}>ETA</Text>
      </View>
      <View style={styles.row}>
        <Icon name="map-marker-distance" size={20} color="#FFB74D" />
        <Text style={styles.value}>{distanceText ?? '—'}</Text>
        <Text style={[styles.label, styles.trailing]}>Distance</Text>
      </View>
      <View style={styles.row}>
        <Icon name="clock-alert" size={20} color="#F06292" />
        <Text style={styles.value}>{bufferMinutes} min</Text>
        <Text style={[styles.label, styles.trailing]}>Buffer</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 12,
    backgroundColor: 'rgba(30, 34, 56, 0.94)',
  },
  heading: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  value: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 10,
    minWidth: 80,
  },
  label: {
    color: '#9FA6C0',
    fontSize: 13,
  },
  trailing: {
    marginLeft: 'auto',
  },
});
