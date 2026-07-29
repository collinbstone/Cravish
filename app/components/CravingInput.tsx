import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  AccessibilityInfo,
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, LIMITS } from '../constants';

interface CravingInputProps {
  value: string;
  onChangeText: (text: string) => void;
  maxLength?: number;
  placeholder?: string;
  label?: string;
}

export const CravingInput: React.FC<CravingInputProps> = ({
  value,
  onChangeText,
  maxLength = LIMITS.cravingDescriptionMaxLength,
  placeholder = 'What are you craving? (optional)',
  label = 'Anything specific in mind?',
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasAnnouncedLimit, setHasAnnouncedLimit] = useState(false);

  const handleTextChange = (text: string) => {
    if (text.length > maxLength) {
      text = text.substring(0, maxLength);
    }
    onChangeText(text);

    if (text.length === maxLength && !hasAnnouncedLimit) {
      AccessibilityInfo.announceForAccessibility(
        `Character limit of ${maxLength} reached`
      );
      setHasAnnouncedLimit(true);
    } else if (text.length < maxLength) {
      setHasAnnouncedLimit(false);
    }
  };

  const isNearLimit = value.length >= maxLength * 0.9;
  const isAtLimit = value.length >= maxLength;

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => {}}
        accessibilityLabel={label}
        accessibilityHint={placeholder}
      >
        <TextInput
          style={[
            styles.input,
            isFocused && styles.inputFocused,
            isAtLimit && styles.inputAtLimit,
          ]}
          value={value}
          onChangeText={handleTextChange}
          placeholder={placeholder}
          placeholderTextColor={COLORS.neutrals.gray[400]}
          maxLength={maxLength}
          multiline
          numberOfLines={3}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          textAlignVertical="top"
          accessibilityLabel={label}
          accessibilityRole="text"
          accessibilityState={{ expanded: false }}
        />
      </TouchableOpacity>
      <View style={styles.counterContainer}>
        <Text
          style={[
            styles.counter,
            isAtLimit && styles.counterAtLimit,
            isNearLimit && !isAtLimit && styles.counterNearLimit,
          ]}
        >
          {value.length}/{maxLength}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.sm,
  },
  input: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.charcoal,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[300],
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    minHeight: 80,
    maxHeight: 120,
    textAlignVertical: 'top',
  },
  inputFocused: {
    borderColor: COLORS.primary.darkSlate,
  },
  inputAtLimit: {
    borderColor: COLORS.error,
  },
  counterContainer: {
    alignItems: 'flex-end',
    marginTop: SPACING.xs,
  },
  counter: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
  },
  counterNearLimit: {
    color: COLORS.secondary.pink,
  },
  counterAtLimit: {
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.error,
  },
});
