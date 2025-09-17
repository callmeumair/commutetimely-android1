import React, {useCallback, useEffect, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {searchPlaces} from '../services/mapbox';
import type {Coordinates, PlaceSuggestion} from '../types';

interface Props {
  proximity?: Coordinates;
  onSelect: (place: PlaceSuggestion) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function DestinationSearchInput({
  proximity,
  onSelect,
  placeholder,
  disabled,
}: Props) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<PlaceSuggestion[]>([]);

  useEffect(() => {
    if (!query || disabled) {
      setResults([]);
      return;
    }
    const handle = setTimeout(async () => {
      try {
        setIsSearching(true);
        const matches = await searchPlaces(query, proximity);
        setResults(matches);
      } catch (error) {
        console.warn('Mapbox search failed', error);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 350);
    return () => clearTimeout(handle);
  }, [query, proximity, disabled]);

  const handleSelect = useCallback(
    (place: PlaceSuggestion) => {
      setQuery(place.name);
      setResults([]);
      onSelect(place);
    },
    [onSelect],
  );

  return (
    <View style={styles.container}>
      <View style={[styles.inputWrapper, disabled && styles.disabled]}>
        <Icon name="magnify" size={20} color="rgba(255,255,255,0.7)" />
        <TextInput
          style={styles.input}
          placeholder={placeholder ?? 'Search destination'}
          placeholderTextColor="rgba(255,255,255,0.5)"
          value={query}
          onChangeText={setQuery}
          editable={!disabled}
        />
        {isSearching ? (
          <ActivityIndicator size="small" color="#64B5F6" />
        ) : null}
      </View>
      {results.length ? (
        <Animated.View entering={FadeInDown.springify()} style={styles.results}>
          <FlatList
            keyboardShouldPersistTaps="handled"
            data={results}
            keyExtractor={item => item.id}
            renderItem={({item}) => (
              <Pressable
                style={styles.resultItem}
                onPress={() => handleSelect(item)}>
                <Text style={styles.resultTitle}>{item.name}</Text>
                <Text style={styles.resultSubtitle} numberOfLines={1}>
                  {item.address ?? 'Unnamed place'}
                </Text>
              </Pressable>
            )}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 10,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(28,32,52,0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 8,
  },
  disabled: {
    opacity: 0.5,
  },
  results: {
    marginTop: 8,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(17,22,37,0.96)',
    maxHeight: 220,
  },
  resultItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  resultTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  resultSubtitle: {
    color: '#9FA6C0',
    marginTop: 2,
    fontSize: 13,
  },
});
