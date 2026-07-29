import React from 'react';
import { View, Text, StyleSheet, ScrollView, ViewStyle } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY, DISCLAIMER } from '../constants';

interface DisclaimerProps {
  variant?: 'full' | 'short';
  style?: ViewStyle;
}

export const Disclaimer: React.FC<DisclaimerProps> = ({
  variant = 'full',
  style,
}) => {
  const text = variant === 'full' ? DISCLAIMER.full : DISCLAIMER.short;

  if (variant === 'short') {
    return (
      <View style={[styles.shortContainer, style]}>
        <Text style={styles.shortText}>{text}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.fullContainer, style]}>
      <Text style={styles.fullText}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  fullContainer: {
    backgroundColor: COLORS.white,
  },
  fullText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    lineHeight: 20,
  },
  shortContainer: {
    paddingVertical: SPACING.sm,
  },
  shortText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    lineHeight: 20,
  },
});
