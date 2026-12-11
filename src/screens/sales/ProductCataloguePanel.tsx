/**
 * ProductCataloguePanel
 *
 * Phase 5 Part 1 — Sales Interface
 *
 * Left / top panel of the sales screen.
 * Renders:
 *   - Search bar (debounced 300 ms)
 *   - Barcode scan button
 *   - Category filter chips
 *   - Product grid (SaleProductCard)
 *   - Infinite-scroll pagination (load next page on end-reached)
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { CategoryChips } from '@/components/sales/CategoryChips';
import { SaleProductCard } from '@/components/sales/SaleProductCard';
import type { Product } from '@/database/types';

export interface ProductCataloguePanelProps {
  /** Number of grid columns — 2 for phone, 3–4 for tablet */
  columnCount: number;
  style?: ViewStyle;
}

export function ProductCataloguePanel({ columnCount, style }: ProductCataloguePanelProps) {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const { businessId } = useAuthStore();
  const {
    products,
    categories,
    currentPage,
    totalPages,
    isLoading,
    error,
    loadProducts,
    loadCategories,
    setFilters,
    setSearchQuery,
    totalCount,
  } = useInventoryStore();

  const { items: cartItems, currency, addItem } = useCartStore();

  // ── Local state ────────────────────────────────────────────────
  const [localSearch, setLocalSearch] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout>>();

  // ── Mount: load catalogue ──────────────────────────────────────
  useEffect(() => {
    if (businessId) {
      loadCategories(businessId);
      loadProducts(businessId, 1);
    }
  }, [businessId]);

  // ── Handle barcode scan return ─────────────────────────────────
  useEffect(() => {
    const scanned = (route.params as any)?.scannedBarcode as string | undefined;
    if (!scanned) return;

    const found = products.find(
      (p) => p.barcode === scanned && p.quantity > 0
    );
    if (found) {
      addItem(found);
    }
    // Clear the param so it doesn't fire again on re-render
    navigation.setParams({ scannedBarcode: undefined });
  }, [(route.params as any)?.scannedBarcode]);

  // ── Search ─────────────────────────────────────────────────────
  const handleSearchChange = useCallback(
    (text: string) => {
      setLocalSearch(text);
      clearTimeout(searchTimer.current);
      searchTimer.current = setTimeout(() => {
        if (!businessId) return;
        setFilters({ searchQuery: text, categoryId: activeCategoryId });
        loadProducts(businessId, 1);
      }, 300);
    },
    [activeCategoryId, businessId]
  );

  const handleClearSearch = useCallback(() => {
    setLocalSearch('');
    clearTimeout(searchTimer.current);
    if (!businessId) return;
    setFilters({ searchQuery: '', categoryId: activeCategoryId });
    loadProducts(businessId, 1);
  }, [activeCategoryId, businessId]);

  // ── Category filter ────────────────────────────────────────────
  const handleCategorySelect = useCallback(
    (categoryId: string | null) => {
      setActiveCategoryId(categoryId);
      if (!businessId) return;
      setFilters({ categoryId, searchQuery: localSearch });
      loadProducts(businessId, 1);
    },
    [localSearch, businessId]
  );

  // ── Barcode scan ───────────────────────────────────────────────
  const handleScanPress = () => {
    // Reuse the existing BarcodeScannerScreen from Phase 4 inventory
    navigation.navigate('inventory/barcode-scanner', {
      mode: 'search',
      returnScreen: 'sales/index',
    });
  };

  // ── Pagination ─────────────────────────────────────────────────
  const handleEndReached = useCallback(() => {
    if (!businessId || isLoading || currentPage >= totalPages) return;
    loadProducts(businessId, currentPage + 1);
  }, [businessId, isLoading, currentPage, totalPages]);

  // ── Cart lookup helper ─────────────────────────────────────────
  const getCartQty = useCallback(
    (productId: string) =>
      cartItems.find((i) => i.product.id === productId)?.quantity ?? 0,
    [cartItems]
  );

  // ── Render ─────────────────────────────────────────────────────
  return (
    <View style={[{ flex: 1, backgroundColor: '#F3F4F6' }, style]}>
      {/* ── Search bar ── */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginHorizontal: 12,
          marginTop: 10,
          marginBottom: 4,
          gap: 8,
        }}
      >
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#FFFFFF',
            borderRadius: 8,
            borderWidth: 1,
            borderColor: '#E5E7EB',
            paddingHorizontal: 10,
            height: 40,
          }}
        >
          <Text style={{ fontSize: 15, color: '#9CA3AF', marginRight: 6 }}>🔍</Text>
          <TextInput
            value={localSearch}
            onChangeText={handleSearchChange}
            placeholder="Search products…"
            placeholderTextColor="#9CA3AF"
            style={{ flex: 1, fontSize: 14, color: '#1F2937', height: 40 }}
            returnKeyType="search"
            clearButtonMode="while-editing"
            accessibilityLabel="Search products"
          />
          {localSearch.length > 0 && (
            <TouchableOpacity onPress={handleClearSearch} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={{ fontSize: 16, color: '#9CA3AF' }}>×</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Barcode scan button */}
        <TouchableOpacity
          onPress={handleScanPress}
          style={{
            width: 40,
            height: 40,
            borderRadius: 8,
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: '#E5E7EB',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          accessibilityLabel="Scan barcode"
        >
          <Text style={{ fontSize: 20 }}>📷</Text>
        </TouchableOpacity>
      </View>

      {/* ── Category chips ── */}
      <CategoryChips
        categories={categories}
        activeCategoryId={activeCategoryId}
        onSelect={handleCategorySelect}
      />

      {/* ── Error banner ── */}
      {error && (
        <View
          style={{
            margin: 12,
            padding: 10,
            backgroundColor: '#FEE2E2',
            borderRadius: 8,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Text style={{ flex: 1, color: '#B91C1C', fontSize: 13 }}>{error}</Text>
          <TouchableOpacity
            onPress={() => businessId && loadProducts(businessId, 1)}
          >
            <Text style={{ color: '#3B82F6', fontSize: 13, fontWeight: '600' }}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── Product count label ── */}
      <Text style={{ marginHorizontal: 14, marginBottom: 4, fontSize: 12, color: '#9CA3AF' }}>
        {totalCount} product{totalCount !== 1 ? 's' : ''}
      </Text>

      {/* ── Product grid ── */}
      <FlatList
        data={products}
        key={columnCount} // force remount when column count changes
        numColumns={columnCount}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 20 }}
        renderItem={({ item }: { item: Product }) => (
          <SaleProductCard
            product={item}
            currency={currency}
            quantityInCart={getCartQty(item.id)}
            onPress={() => { if (item.quantity > 0) addItem(item); }}
            columnCount={columnCount}
          />
        )}
        ListEmptyComponent={
          isLoading ? null : (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
              <Text style={{ fontSize: 14, color: '#9CA3AF' }}>No products found</Text>
            </View>
          )
        }
        ListFooterComponent={
          isLoading ? (
            <ActivityIndicator color="#10B981" style={{ marginVertical: 16 }} />
          ) : null
        }
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
        removeClippedSubviews
      />
    </View>
  );
}

export default ProductCataloguePanel;
