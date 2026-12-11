/**
 * Sales Stack Layout
 *
 * Phase 5 Part 1 — Expo Router stack navigator for all sales screens.
 * Entry point: /sales → SalesScreen
 *
 * Header colour is green (#10B981) to visually distinguish from the
 * inventory stack (blue #3B82F6).
 */

import { Stack } from 'expo-router';

export default function SalesLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#10B981' },
        headerTintColor: '#ffffff',
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: 'Sales', headerLargeTitle: false }}
      />
      <Stack.Screen
        name="payment-placeholder"
        options={{
          title: 'Payment',
          presentation: 'modal',
        }}
      />
    </Stack>
  );
}
