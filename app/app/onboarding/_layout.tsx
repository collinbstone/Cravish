import { Stack } from 'expo-router';
import { COLORS } from '../../constants';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: COLORS.background },
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="name" />
      <Stack.Screen name="pregnancy" />
      <Stack.Screen name="due-date" />
      <Stack.Screen name="dietary" />
      <Stack.Screen name="goals" />
      <Stack.Screen name="aversions" />
      <Stack.Screen name="location" />
      <Stack.Screen name="disclaimer" />
    </Stack>
  );
}
