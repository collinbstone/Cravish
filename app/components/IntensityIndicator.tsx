import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants';

interface IntensityIndicatorProps {
  intensity: 1 | 2 | 3;
  size?: 'small' | 'medium' | 'large';
}

const SIZE_MAP = {
  small: { dot: 6, gap: 3 },
  medium: { dot: 8, gap: 4 },
  large: { dot: 10, gap: 5 },
};

const COLORS_MAP = {
  1: COLORS.secondary.green,
  2: COLORS.secondary.pink,
  3: COLORS.error,
};

export function IntensityIndicator({ intensity, size = 'medium' }: IntensityIndicatorProps) {
  const { dot, gap } = SIZE_MAP[size];
  const color = COLORS_MAP[intensity];

  return (
    <View style={styles.container}>
      {[1, 2, 3].map((level) => (
        <View
          key={level}
          style={[
            styles.dot,
            {
              width: dot,
              height: dot,
              marginRight: level < 3 ? gap : 0,
              backgroundColor: level <= intensity ? color : COLORS.neutrals.gray[300],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    borderRadius: RADIUS.full,
  },
});
