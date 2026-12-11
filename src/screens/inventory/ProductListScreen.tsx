/**
 * ProductListScreen
 *
 * Phase 4 — Wave 3A: Inventory Management UI
 *
 * Paginated, searchable, filterable list of products.
 * xs/sm → single-column FlatList; md+ → two-column FlatList.
 */

import React, { useEffect, useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useAuthStore } from '@/stores/authStore';
import { ProductCard } from '@/components/inventory/ProductCard';
import { ProductSearchBar } from '@/components/inventory/ProductSearchBar';

// ============================================================================
// SCREEN
// ============================================================================

export function ProductListScreen() {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();

  const { currentUser, businessId, permissions } = useAuthStore();
  const hasPermission = useCallback(
    (perm: string) =>
      currentUser?.role === 'owner' || permissions?.[perm] === true,
    [currentUser, permissions]
  );

  const {
    products,
    totalCount,
    currentPage,
    totalPages,
    searchQuery,
    filters,
    isLoading,
    error,
    loadProducts,
    loadCategories,
    setSearchQuery,
    setFilters,
    setPage,
    archiveProduct,
    categories,
  } = useInventoryStore();

  // Local search text — debounced before dispatching to store
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // On mount: load categories and first page
  useEffect(() => {
    if (!businessId) return;
    loadCategories(businessId);
    loadProducts(businessId, 1);
  }, [businessId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced search
  const handleSearchChange = useCallback(
    (text: string) => {
      setLocalSearch(text);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        setSearchQuery(text);
        if (businessId) loadProducts(businessId, 1);
      }, 300);
    },
    [businessId, loadProducts, setSearchQuery]
  );

  const handleSearchClear = useCallback(() => {
    setLocalSearch('');
    setSearchQuery('');
    if (businessId) loadProducts(businessId, 1);
  }, [businessId, loadProducts, setSearchQuery]);

  // Remove a filter chip
  const removeFilterChip = useCallback(
    (key: 'categoryId' | 'stockStatus' | 'currency') => {
      if (key === 'categoryId') setFilters({ categoryId: null });
      else if (key === 'stockStatus') setFilters({ stockStatus: 'all' });
      else if (key === 'currency') setFilters({ currency: 'all' });
      if (businessId) loadProducts(businessId, 1);
    },
    [businessId, loadProducts, setFilters]
  );

  // Pagination
  const handlePrevPage = useCallback(() => {
    if (currentPage <= 1 || !businessId) return;
    const prev = currentPage - 1;
    setPage(prev);
    loadProducts(businessId, prev);
  }, [businessId, currentPage, loadProducts, setPage]);

  const handleNextPage = useCallback(() => {
    if (currentPage >= totalPages || !businessId) return;
    const next = currentPage + 1;
    setPage(next);
    loadProducts(businessId, next);
  }, [businessId, currentPage, totalPages, loadProducts, setPage]);

  // Per-card action sheet (uses Alert as a lightweight substitute)
  const openCardMenu = useCallback(
    (product: any) => {
      const options: Array<{ text: string; onPress: () => void; style?: 'default' | 'cancel' | 'destructive' }> = [
        {
          text: 'View Details',
          onPress: () => navigation.navigate('ProductDetail', { productId: product.id }),
        },
      ];

      if (hasPermission('manage_products')) {
        options.push({
          text: 'Edit',
          onPress: () =>
            navigation.navigate('ProductForm', { productId: product.id }),
        });
      }

      if (hasPermission('adjust_stock')) {
        options.push({
          text: 'Adjust Stock',
          onPress: () =>
            navigation.navigate('StockAdjustment', { productId: product.id }),
        });
      }

      if (hasPermission('manage_products')) {
        options.push({
          text: 'Archive',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Archive Product',
              `Archive "${product.product_name}"? It will no longer appear in active listings.`,
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Archive',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      await archiveProduct(product.id, currentUser?.id ?? '');
                      if (businessId) loadProducts(businessId, currentPage);
                    } catch (err) {
                      Alert.alert(
                        'Error',
                        err instanceof Error ? err.message : 'Failed to archive'
                      );
                    }
                  },
                },
              ]
            );
          },
        });
      }

      options.push({ text: 'Cancel', style: 'cancel', onPress: () => {} });

      Alert.alert(product.product_name ?? 'Product', undefined, options);
    },
    [
      archiveProduct,
      businessId,
      currentPage,
      currentUser,
      hasPermission,
      loadProducts,
      navigation,
    ]
  );

  // Responsive columns
  const isWide = width >= 641;
  const numColumns = isWide ? 2 : 1;

  // Active filter chips
  const activeChips: Array<{ key: 'categoryId' | 'stockStatus' | 'currency'; label: string }> =
    [];
  if (filters.categoryId) {
    const cat = categories.find((c) => c.id === filters.categoryId);
    activeChips.push({ key: 'categoryId', label: cat?.name ?? filters.categoryId ?? '' });
  }
  if (filters.stockStatus !== 'all') {
    activeChips.push({ key: 'stockStatus', label: filters.stockStatus.replace('_', ' ') });
  }
  if (filters.currency !== 'all') {
    activeChips.push({ key: 'currency', label: filters.currency });
  }

  // Render a single product card, padded for 2-col layout
  const renderItem = ({ item }: { item: any }) => (
    <View style={isWide ? { flex: 1, marginHorizontal: 4 } : {}}>
      <ProductCard
        product={item}
        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        showActions={false}
        onEdit={
          hasPermission('manage_products')
            ? () => navigation.navigate('ProductForm', { productId: item.id })
            : undefined
        }
        onAdjustStock={
          hasPermission('adjust_stock')
            ? () => navigation.navigate('StockAdjustment', { productId: item.id })
            : undefined
        }
        onArchive={
          hasPermission('manage_products')
            ? () => openCardMenu(item)
            : undefined
        }
      />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      {/* ---- HEADER ---- */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 8,
          backgroundColor: '#FFFFFF',
          borderBottomWidth: 1,
          borderBottomColor: '#F3F4F6',
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: '700', color: '#1F2937' }}>
          Products
        </Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity
            onPress={() => navigation.navigate('BarcodeScanner', { mode: 'search' })}
            style={{
              backgroundColor: '#F3F4F6',
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 7,
            }}
          >
            <Text style={{ fontSize: 13, color: '#374151', fontWeight: '600' }}>
              📷 Scan
            </Text>
          </TouchableOpacity>
          {hasPermission('register_product') && (
            <TouchableOpacity
              onPress={() => navigation.navigate('ProductForm', {})}
              style={{
                backgroundColor: '#3B82F6',
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 7,
              }}
            >
              <Text style={{ fontSize: 13, color: '#FFFFFF', fontWeight: '600' }}>
                + Add
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ---- SEARCH + FILTERS ---- */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 12,
          backgroundColor: '#FFFFFF',
        }}
      >
        <ProductSearchBar
          value={localSearch}
          onChangeText={handleSearchChange}
          onClear={handleSearchClear}
        />

        {/* Filter chips row */}
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 6,
            marginBottom: 10,
          }}
        >
          {activeChips.map((chip) => (
            <TouchableOpacity
              key={chip.key}
              onPress={() => removeFilterChip(chip.key)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#EFF6FF',
                borderRadius: 9999,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text style={{ fontSize: 12, color: '#3B82F6', marginRight: 4 }}>
                {chip.label}
              </Text>
              <Text style={{ fontSize: 12, color: '#3B82F6', fontWeight: '700' }}>
                ×
              </Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            onPress={() => {
              Alert.alert('Filters', 'Full filter sheet coming in Wave 3B.');
            }}
            style={{
              backgroundColor: '#F3F4F6',
              borderRadius: 9999,
              paddingHorizontal: 12,
              paddingVertical: 4,
            }}
          >
            <Text style={{ fontSize: 12, color: '#6B7280', fontWeight: '600' }}>
              🔧 Filters
            </Text>
          </TouchableOpacity>
        </View>

        {/* Product count */}
        <Text style={{ fontSize: 12, color: '#6B7280', marginBottom: 8 }}>
          Showing {products.length} of {totalCount} products
        </Text>
      </View>

      {/* ---- ERROR ---- */}
      {error ? (
        <View
          style={{
            backgroundColor: '#FEE2E2',
            margin: 16,
            borderRadius: 8,
            padding: 12,
          }}
        >
          <Text style={{ color: '#B91C1C', fontSize: 13 }}>{error}</Text>
        </View>
      ) : null}

      {/* ---- LIST ---- */}
      {isLoading && products.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color="#3B82F6" size="large" />
          <Text style={{ color: '#6B7280', marginTop: 12, fontSize: 14 }}>
            Loading products…
          </Text>
        </View>
      ) : (
        <FlatList
          key={numColumns} // force re-mount when columns change
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          numColumns={numColumns}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          onLongPress={undefined}
          ListEmptyComponent={
            <View
              style={{ alignItems: 'center', paddingVertical: 48 }}
            >
              <Text style={{ fontSize: 36, marginBottom: 8 }}>📭</Text>
              <Text style={{ color: '#6B7280', fontSize: 15 }}>
                No products found
              </Text>
              {hasPermission('register_product') && (
                <TouchableOpacity
                  onPress={() => navigation.navigate('ProductForm', {})}
                  style={{
                    marginTop: 16,
                    backgroundColor: '#3B82F6',
                    borderRadius: 8,
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                  }}
                >
                  <Text style={{ color: '#fff', fontWeight: '600' }}>
                    Add First Product
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}

      {/* ---- PAGINATION ---- */}
      {totalPages > 1 && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: 12,
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: '#F3F4F6',
          }}
        >
          <TouchableOpacity
            onPress={handlePrevPage}
            disabled={currentPage <= 1}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 8,
              backgroundColor: currentPage <= 1 ? '#F3F4F6' : '#3B82F6',
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: currentPage <= 1 ? '#9CA3AF' : '#FFFFFF',
              }}
            >
              ‹ Prev
            </Text>
          </TouchableOpacity>

          <Text style={{ fontSize: 13, color: '#6B7280' }}>
            {currentPage} / {totalPages}
          </Text>

          <TouchableOpacity
            onPress={handleNextPage}
            disabled={currentPage >= totalPages}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 8,
              backgroundColor: currentPage >= totalPages ? '#F3F4F6' : '#3B82F6',
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: currentPage >= totalPages ? '#9CA3AF' : '#FFFFFF',
              }}
            >
              Next ›
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export default ProductListScreen;
