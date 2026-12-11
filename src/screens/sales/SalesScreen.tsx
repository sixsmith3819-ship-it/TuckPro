/**
 * SalesScreen
 *
 * Phase 5 Part 1 — Sales Interface
 *
 * Root screen for the sales module.
 * Detects screen width and switches between:
 *   - Phone layout  (< 768 px): ProductCataloguePanel stacked above CartPanel
 *   - Tablet layout (≥ 768 px): ProductCataloguePanel (60 %) | CartPanel (40 %)
 *
 * Permission gate: requires canRecordSales or owner role.
 */

import React, { useCallback } from 'react';
import { Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { ProductCataloguePanel } from './ProductCataloguePanel';
import { CartPanel } from './CartPanel';

// Breakpoint: tablet layout when >= 768 px
const TABLET_BREAKPOINT = 768;

// Column counts per layout
const PHONE_COLUMNS = 2;
const TABLET_MD_COLUMNS = 3;
const TABLET_LG_COLUMNS = 4;
const TABLET_LG_BREAKPOINT = 1025;

export function SalesScreen() {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();

  const { currentUser, permissions } = useAuthStore();
  const { isCartExpanded } = useCartStore();

  // ── Permission check ───────────────────────────────────────────
  const canSell =
    currentUser?.role === 'owner' || permissions?.canRecordSales === true;

  if (!canSell) {
    return <AccessDeniedView onBack={() => navigation.goBack()} />;
  }

  // ── Layout detection ───────────────────────────────────────────
  const isTablet = width >= TABLET_BREAKPOINT;
  const isPhone = !isTablet;

  const catalogueColumns =
    width >= TABLET_LG_BREAKPOINT
      ? TABLET_LG_COLUMNS
      : isTablet
      ? TABLET_MD_COLUMNS
      : PHONE_COLUMNS;

  // ── Phone layout ───────────────────────────────────────────────
  if (isPhone) {
    return (
      <View style={{ flex: 1, backgroundColor: '#F3F4F6' }}>
        {/* Catalogue takes remaining flex when cart is collapsed */}
        <ProductCataloguePanel
          columnCount={catalogueColumns}
          style={{ flex: isCartExpanded ? 0 : 1 }}
        />

        {/* Cart panel anchored to bottom */}
        <CartPanel
          isPhone
          style={{
            flex: isCartExpanded ? 1 : 0,
            // When collapsed, give just enough room for the pill header
            minHeight: isCartExpanded ? undefined : 50,
          }}
        />
      </View>
    );
  }

  // ── Tablet layout ──────────────────────────────────────────────
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: '#F3F4F6' }}>
      {/* Left: product catalogue — 60 % */}
      <ProductCataloguePanel
        columnCount={catalogueColumns}
        style={{ flex: 3 }}
      />

      {/* Right: cart — 40 % */}
      <CartPanel isPhone={false} style={{ flex: 2 }} />
    </View>
  );
}

// ── Access Denied ─────────────────────────────────────────────────────────────

function AccessDeniedView({ onBack }: { onBack: () => void }) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F9FAFB',
        padding: 24,
      }}
    >
      <Text style={{ fontSize: 48, marginBottom: 16 }}>🔒</Text>
      <Text style={{ fontSize: 20, fontWeight: '700', color: '#1F2937', marginBottom: 8 }}>
        Access Denied
      </Text>
      <Text
        style={{
          fontSize: 14,
          color: '#6B7280',
          textAlign: 'center',
          marginBottom: 24,
          lineHeight: 20,
        }}
      >
        You don't have permission to record sales.{'\n'}
        Contact the business owner to request access.
      </Text>
      <TouchableOpacity
        onPress={onBack}
        style={{
          paddingHorizontal: 24,
          paddingVertical: 12,
          backgroundColor: '#10B981',
          borderRadius: 8,
        }}
        accessibilityRole="button"
      >
        <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '600' }}>
          Go Back
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default SalesScreen;
