import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from '../contexts/AuthContext';
import { COLORS, TYPOGRAPHY } from '../constants';
import { useFonts, PlayfairDisplay_600SemiBold } from '@expo-google-fonts/playfair-display';
import { Lato_400Regular, Lato_700Bold } from '@expo-google-fonts/lato';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_600SemiBold,
    Lato_400Regular,
    Lato_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary.darkSlate} />
      </View>
    );
  }

  const content = (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: COLORS.background },
          headerStyle: {
            backgroundColor: COLORS.background,
          },
          headerTitleStyle: {
            fontFamily: TYPOGRAPHY.fonts.primary,
            color: COLORS.neutrals.charcoal,
          },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen
          name="index"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="auth"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="onboarding"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="suggestions"
          options={{ headerShown: true, headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="meal-action"
          options={{ headerShown: true, headerBackTitle: 'Back' }}
        />
      </Stack>
    </>
  );

  if (Platform.OS === 'web') {
    return (
      <AuthProvider>
        <GestureHandlerRootView style={styles.webContainer}>
          <View style={styles.webContent}>
            {content}
          </View>
        </GestureHandlerRootView>
      </AuthProvider>
    );
  }

  return (
    <AuthProvider>
      <GestureHandlerRootView style={styles.container}>
        <View style={styles.container}>
          {content}
        </View>
      </GestureHandlerRootView>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  webContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  webContent: {
    flex: 1,
    width: '100%',
    maxWidth: 800,
  },
});
