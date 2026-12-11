/**
 * Sales Stack Layout
 *
 * Phase 5 — Expo Router stack navigator for all sales screens.
 * Header colour: green (#10B981) — distinct from inventory blue (#3B82F6).
 *
 * Part 1: index (SalesScreen)
 * Part 2: checkout (CheckoutScreen), sale-success (SaleSuccessScreen)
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
      {/* Part 1 — Sales Interface */}
      <Stack.Screen
        name="index"
        options={{ title: 'Sales', headerLargeTitle: false }}
      />

      {/* Part 2 — Checkout */}
      <Stack.Screen
        name="checkout"
        options={{
          title: 'Checkout',
          presentation: 'modal',
        }}
      />

      {/* Part 2 — Sale Success (back navigation disabled) */}
      <Stack.Screen
        name="sale-success"
        options={{
          title: 'Sale Complete',
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />

      {/* Legacy placeholder — redirects to checkout on mount */}
      <Stack.Screen
        name="payment-placeholder"
        options={{ title: 'Payment', presentation: 'modal', headerShown: false }}
      />
    </Stack>
  );
}
