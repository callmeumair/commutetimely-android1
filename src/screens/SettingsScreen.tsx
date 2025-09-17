import React, {useState} from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import Animated, {FadeInUp} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import useCommuteStore from '../stores/commuteStore';
import {requestBackgroundLocationPermission} from '../services/location';
import {
  cancelAllNotifications,
  initializeNotifications,
} from '../services/notifications';

function SettingsScreen() {
  const {bufferMinutes, savedCommutes, actions} = useCommuteStore(state => ({
    bufferMinutes: state.bufferMinutes,
    savedCommutes: state.savedCommutes,
    actions: state.actions,
  }));
  const [backgroundEnabled, setBackgroundEnabled] = useState(false);

  const adjustBuffer = (delta: number) => {
    const next = Math.min(45, Math.max(0, bufferMinutes + delta));
    actions.setBufferMinutes(next);
  };

  const toggleBackground = async () => {
    if (!backgroundEnabled) {
      const granted = await requestBackgroundLocationPermission();
      if (!granted) {
        Alert.alert(
          'Permission needed',
          'Background location access lets us keep recalculating your commute even if you close the app.',
        );
        return;
      }
      await initializeNotifications();
      setBackgroundEnabled(true);
    } else {
      await cancelAllNotifications();
      setBackgroundEnabled(false);
    }
  };

  const confirmClear = () => {
    if (!savedCommutes.length) {
      return;
    }
    Alert.alert(
      'Clear saved commutes?',
      'This removes all saved destinations.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () =>
            savedCommutes.forEach(item => actions.deleteSavedCommute(item.id)),
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Animated.View entering={FadeInUp.springify()}>
        <Text style={styles.heading}>Settings</Text>
        <Text style={styles.subtitle}>
          Tailor commute alerts to match your routine.
        </Text>
      </Animated.View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Buffer defaults</Text>
        <Text style={styles.sectionSubtitle}>
          We always add extra time—tweak the baseline and we will stack weather
          adjustments on top.
        </Text>
        <View style={styles.bufferControl}>
          <Pressable
            style={styles.adjustButton}
            onPress={() => adjustBuffer(-5)}>
            <Icon name="minus" size={20} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.bufferValue}>{bufferMinutes} min</Text>
          <Pressable
            style={styles.adjustButton}
            onPress={() => adjustBuffer(5)}>
            <Icon name="plus" size={20} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Background recalculations</Text>
        <View style={styles.row}>
          <Text style={styles.rowText}>Enable headless updates</Text>
          <Switch value={backgroundEnabled} onValueChange={toggleBackground} />
        </View>
        <Text style={styles.sectionSubtitle}>
          When enabled we refresh the ETA every few minutes and update the
          notification if conditions change.
        </Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Saved commutes</Text>
        <Text style={styles.sectionSubtitle}>
          You currently have {savedCommutes.length} saved commute(s).
        </Text>
        <Pressable style={styles.dangerButton} onPress={confirmClear}>
          <Icon name="trash-can-outline" size={18} color="#FF8A80" />
          <Text style={styles.dangerText}>Clear all saved commutes</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

export default SettingsScreen;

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
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    color: '#9FA6C0',
    marginTop: 6,
  },
  section: {
    marginTop: 28,
    backgroundColor: 'rgba(26,33,56,0.95)',
    borderRadius: 18,
    padding: 18,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionSubtitle: {
    color: '#9FA6C0',
    marginTop: 6,
    fontSize: 13,
  },
  bufferControl: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  adjustButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#303A59',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bufferValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  row: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowText: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  dangerButton: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  dangerText: {
    color: '#FF8A80',
    fontSize: 14,
    marginLeft: 8,
  },
});
