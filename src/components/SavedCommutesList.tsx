import React from 'react';
import {FlatList, Pressable, StyleSheet, Text, View} from 'react-native';
import Animated, {FadeInUp} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type {PlaceSuggestion} from '../types';

interface SavedCommuteItem {
  id: string;
  label: string;
  destination: PlaceSuggestion;
  preferredArrivalIso: string;
  bufferMinutes: number;
}

interface Props {
  savedCommutes: SavedCommuteItem[];
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export function SavedCommutesList({savedCommutes, onSelect, onDelete}: Props) {
  if (!savedCommutes.length) {
    return null;
  }
  return (
    <View style={styles.wrapper}>
      <Text style={styles.heading}>Saved commutes</Text>
      <FlatList
        data={savedCommutes}
        keyExtractor={item => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({item, index}) => (
          <Animated.View
            entering={FadeInUp.delay(index * 80)}
            style={styles.card}>
            <Pressable
              style={styles.cardBody}
              onPress={() => onSelect(item.id)}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.destination}>{item.destination.name}</Text>
              <Text style={styles.arrival}>
                Arrive{' '}
                {new Date(item.preferredArrivalIso).toLocaleTimeString([], {
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </Text>
            </Pressable>
            <Pressable style={styles.delete} onPress={() => onDelete(item.id)}>
              <Icon name="delete-outline" size={18} color="#FF867C" />
            </Pressable>
          </Animated.View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 12,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: 'rgba(26, 31, 50, 0.9)',
    borderRadius: 18,
    padding: 12,
    marginRight: 12,
    alignItems: 'center',
  },
  cardBody: {
    maxWidth: 180,
  },
  label: {
    color: '#90CAF9',
    fontSize: 14,
    fontWeight: '600',
  },
  destination: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 4,
  },
  arrival: {
    color: '#B0BEC5',
    fontSize: 12,
    marginTop: 6,
  },
  delete: {
    marginLeft: 12,
    padding: 6,
  },
});
