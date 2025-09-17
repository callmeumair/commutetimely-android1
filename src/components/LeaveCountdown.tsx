import React, {useEffect, useState} from 'react';
import {StyleSheet, Text} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {differenceInMinutes, formatDistanceStrict, parseISO} from 'date-fns';
import {formatClockTime} from '../utils/time';

interface Props {
  leaveTimeIso: string;
  arrivalTimeIso: string;
}

export function LeaveCountdown({leaveTimeIso, arrivalTimeIso}: Props) {
  const [remainingMinutes, setRemainingMinutes] = useState(
    differenceInMinutes(parseISO(leaveTimeIso), new Date()),
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingMinutes(
        differenceInMinutes(parseISO(leaveTimeIso), new Date()),
      );
    }, 60000);

    return () => clearInterval(interval);
  }, [leaveTimeIso]);

  if (remainingMinutes <= 0) {
    return (
      <Animated.View entering={FadeInDown.springify()} style={styles.alert}>
        <Text style={styles.alertTitle}>Leave now</Text>
        <Text style={styles.alertSubtitle}>
          To arrive by {formatClockTime(arrivalTimeIso)}, head out immediately.
        </Text>
      </Animated.View>
    );
  }

  const leavePhrase = formatDistanceStrict(parseISO(leaveTimeIso), new Date(), {
    roundingMethod: 'ceil',
  });

  return (
    <Animated.View entering={FadeInDown.springify()} style={styles.container}>
      <Text style={styles.title}>Leave in {leavePhrase}</Text>
      <Text style={styles.subtitle}>
        Depart by {formatClockTime(leaveTimeIso)} to reach by{' '}
        {formatClockTime(arrivalTimeIso)}.
      </Text>
    </Animated.View>
  );
}

const baseCard = {
  borderRadius: 16,
  padding: 16,
  marginVertical: 12,
};

const styles = StyleSheet.create({
  container: {
    ...baseCard,
    backgroundColor: '#1B5E20',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
  },
  alert: {
    ...baseCard,
    backgroundColor: '#B71C1C',
  },
  alertTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  alertSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
  },
});
