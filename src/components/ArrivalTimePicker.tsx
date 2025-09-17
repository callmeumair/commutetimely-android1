import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {formatClockTime} from '../utils/time';

interface Props {
  valueIso?: string;
  onChange: (iso: string) => void;
}

export function ArrivalTimePicker({valueIso, onChange}: Props) {
  const currentValue = useMemo(() => {
    if (!valueIso) {
      return undefined;
    }
    return new Date(valueIso);
  }, [valueIso]);

  const handleOpen = () => {
    const base = currentValue ?? new Date(Date.now() + 60 * 60 * 1000);
    DateTimePickerAndroid.open({
      value: base,
      mode: 'time',
      is24Hour: false,
      onChange: (_event: DateTimePickerEvent, date?: Date) => {
        if (!date) {
          return;
        }
        const now = new Date();
        const selected = new Date(now);
        selected.setHours(date.getHours());
        selected.setMinutes(date.getMinutes());
        selected.setSeconds(0);
        selected.setMilliseconds(0);
        if (selected.getTime() <= now.getTime()) {
          selected.setDate(selected.getDate() + 1);
        }
        onChange(selected.toISOString());
      },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Desired arrival time</Text>
      <Icon.Button
        name="clock-outline"
        backgroundColor="rgba(25,30,48,0.96)"
        color="#64B5F6"
        borderRadius={16}
        size={18}
        onPress={handleOpen}
        style={styles.button}>
        <Text style={styles.buttonLabel}>
          {currentValue ? formatClockTime(currentValue) : 'Select time'}
        </Text>
      </Icon.Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 8,
  },
  button: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  buttonLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
