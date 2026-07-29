import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { COLORS } from '../constants';

interface WebContainerProps {
  children: React.ReactNode;
}

export const WebContainer: React.FC<WebContainerProps> = ({ children }) => {
  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  return (
    <View style={styles.webWrapper}>
      <View style={styles.contentContainer}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  webWrapper: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'flex-start',
    minHeight: Platform.OS === 'web' ? 800 : undefined,
  },
  contentContainer: {
    width: '100%',
    maxWidth: 800,
    flex: 1,
  },
});
