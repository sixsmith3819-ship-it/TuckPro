/**
 * Inventory Stack Layout
 *
 * Phase 4 — Expo Router stack navigator for all inventory screens.
 * Entry point: /inventory  → InventoryDashboardScreen
 */

import { Stack } from 'expo-router';

export default function InventoryLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#3B82F6' },
        headerTintColor: '#ffffff',
        headerTitleStyle: { fontWeight: '700' },
      }}>
      <Stack.Screen
        name="index"
        options={{ title: 'Inventory', headerLargeTitle: true }}
      />
      <Stack.Screen name="products" options={{ title: 'Products' }} />
      <Stack.Screen name="product-detail" options={{ title: 'Product Details' }} />
      <Stack.Screen
        name="product-form"
        options={({ route }: any) => ({
          title: route.params?.productId ? 'Edit Product' : 'Add Product',
          presentation: 'modal',
        })}
      />
      <Stack.Screen
        name="barcode-scanner"
        options={{
          title: 'Scan Barcode',
          presentation: 'fullScreenModal',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="bulk-import"
        options={{ title: 'Import Products', presentation: 'modal' }}
      />
      <Stack.Screen
        name="stock-receiving"
        options={{ title: 'Receive Stock', presentation: 'modal' }}
      />
      <Stack.Screen
        name="stock-adjustment"
        options={{ title: 'Adjust Stock', presentation: 'modal' }}
      />
      <Stack.Screen
        name="low-stock-alerts"
        options={{ title: 'Stock Alerts' }}
      />
    </Stack>
  );
}
