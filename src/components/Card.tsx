import React, {PropsWithChildren} from 'react';
import {StyleSheet, View, ViewStyle} from 'react-native';

interface Props extends PropsWithChildren {
  style?: ViewStyle;
}

export function Card({children, style}: Props) {
  return <View style={[styles.container, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: 'rgba(25, 30, 55, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: {width: 0, height: 8},
    shadowRadius: 20,
    elevation: 4,
  },
});
