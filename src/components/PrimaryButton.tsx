import React from 'react';
import {Pressable, StyleSheet, Text, ViewStyle} from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PrimaryButton({label, onPress, disabled, style}: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  return (
    <AnimatedPressable
      entering={FadeInDown.springify().stiffness(150)}
      style={[styles.button, disabled && styles.disabled, style, animatedStyle]}
      disabled={disabled}
      onPress={() => {
        scale.value = withSpring(0.96, {stiffness: 250, damping: 15}, () => {
          scale.value = withSpring(1);
        });
        onPress();
      }}>
      <Text style={styles.label}>{label}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#1A73E8',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  label: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
});
