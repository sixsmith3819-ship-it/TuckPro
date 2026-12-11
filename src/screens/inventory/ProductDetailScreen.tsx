/**
 * ProductDetailScreen
 *
 * Phase 4 — Wave 3A: Inventory Management UI
 *
 * Detailed view for a single product including pricing, stock info,
 * history toggle, and owner-level destructive actions.
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useStockStore } from '@/stores/stockStore';
import { useAuthStore } from '@/stores/authStore';
import { calculateProfitMargin } from '@/utils/currency';
import { StockBadge } from '@/components/inventory/StockBadge';
import { PriceDisplay } from '@/components/inventory/PriceDisplay';

// ============================================================================
// HELPERS
// ============================================================================

function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

function isExpiringSoon(iso?: string | null): boolean {
  if (!iso) return false;
  try {
    const diff = new Date(iso).getTime() - Date.now();
    return diff <= 30 * 24 * 60 * 60 * 1000; // 30 days
  } catch {
    return false;
  }
}

function formatMovementType(raw: string): string {
  return raw
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

// ============================================================================
// SKELETON
// ============================================================================

function SkeletonBlock({ height = 24, style }: { height?: number; style?: object }) {
  return (
    <View
      style={[
        {
          height,
          backgroundColor: '#E5E7EB',
          borderRadius: 6,
          marginBottom: 8,
          opacity: 0.5,
        },
        style,
      ]}
    />
  );
}

function SkeletonCard() {
  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
      }}
    >
      <SkeletonBlock height={20} style={{ width: '60%' }} />
      <SkeletonBlock height={16} style={{ width: '40%' }} />
      <SkeletonBlock height={16} style={{ width: '80%' }} />
    </View>
  );
}

// ============================================================================
// DETAIL ROW
// ============================================================================

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
      }}
    >
      <Text style={{ fontSize: 13, color: '#6B7280', flex: 1 }}>{label}</Text>
      <View style={{ flex: 2, alignItems: 'flex-end' }}>{children}</View>
    </View>
  );
}

// ============================================================================
// SECTION CARD
// ============================================================================

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
      }}
    >
      <Text
        style={{ fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 10 }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

// ============================================================================
// SCREEN
// ============================================================================

export function ProductDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { productId } = route.params ?? {};

  const { currentUser, businessId, permissions } = useAuthStore();
  const hasPermission = useCallback(
    (perm: string) =>
      currentUser?.role === 'owner' || permissions?.[perm] === true,
    [currentUser, permissions]
  );

  const {
    selectedProduct,
    isLoading,
    error,
    loadProductDetails,
    archiveProduct,
    deleteProduct,
  } = useInventoryStore();

  const {
    movements,
    isLoading: movLoading,
    loadStockMovements,
  } = useStockStore();

  const [historyExpanded, setHistoryExpanded] = useState(false);
  // Two-step delete confirm
  const [deleteStep, setDeleteStep] = useState<0 | 1>(0);

  useEffect(() => {
    if (productId) {
      loadProductDetails(productId);
    }
  }, [productId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleToggleHistory = useCallback(() => {
    if (!historyExpanded && productId) {
      loadStockMovements(productId);
    }
    setHistoryExpanded((v) => !v);
  }, [historyExpanded, loadStockMovements, productId]);

  const handleArchive = useCallback(() => {
    if (!selectedProduct) return;
    Alert.alert(
      'Archive Product',
      `Archive "${selectedProduct.product_name}"? It will remain in historical records but won't appear in active listings.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          style: 'destructive',
          onPress: async () => {
            try {
              await archiveProduct(selectedProduct.id, currentUser?.id ?? '');
              navigation.goBack();
            } catch (err) {
              Alert.alert(
                'Error',
                err instanceof Error ? err.message : 'Failed to archive product'
              );
            }
          },
        },
      ]
    );
  }, [archiveProduct, currentUser, navigation, selectedProduct]);

  const handleDelete = useCallback(() => {
    if (!selectedProduct) return;

    if (deleteStep === 0) {
      Alert.alert(
        'Delete Product',
        `This will permanently delete "${selectedProduct.product_name}". This action cannot be undone.\n\nPress Delete again to confirm.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => setDeleteStep(1),
          },
        ]
      );
    } else {
      Alert.alert(
        'Confirm Permanent Delete',
        `Are you absolutely sure? "${selectedProduct.product_name}" will be gone forever.`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => setDeleteStep(0),
          },
          {
            text: 'Yes, Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteProduct(selectedProduct.id, currentUser?.id ?? '');
                navigation.goBack();
              } catch (err) {
                setDeleteStep(0);
                Alert.alert(
                  'Error',
                  err instanceof Error ? err.message : 'Failed to delete product'
                );
              }
            },
          },
        ]
      );
    }
  }, [currentUser, deleteProduct, deleteStep, navigation, selectedProduct]);

  // ---- Loading skeleton ----
  if (isLoading && !selectedProduct) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: '#F9FAFB' }}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      >
        {[0, 1, 2, 3].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </ScrollView>
    );
  }

  // ---- Error state ----
  if (error && !selectedProduct) {
    return (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}
      >
        <Text style={{ fontSize: 36, marginBottom: 12 }}>⚠️</Text>
        <Text style={{ color: '#EF4444', textAlign: 'center', fontSize: 14 }}>
          {error}
        </Text>
        <TouchableOpacity
          onPress={() => productId && loadProductDetails(productId)}
          style={{
            marginTop: 16,
            backgroundColor: '#3B82F6',
            borderRadius: 8,
            paddingHorizontal: 20,
            paddingVertical: 10,
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!selectedProduct) {
    return (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}
      >
        <Text style={{ color: '#9CA3AF', fontSize: 15 }}>Product not found.</Text>
      </View>
    );
  }

  const p = selectedProduct;

  // Profit margin — prices are stored as minor units; convert to major for calc
  const buyMajor = p.buying_price / 100;
  const sellMajor = p.selling_price / 100;
  const margin = calculateProfitMargin(buyMajor, sellMajor);
  const marginPositive = margin.amount >= 0;
  const marginColor = marginPositive ? '#10B981' : '#EF4444';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#F9FAFB' }}
      contentContainerStyle={{ padding: 16, paddingBottom: 48 }}
    >
      {/* ---- HEADER CARD ---- */}
      <SectionCard title="">
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 8,
          }}
        >
          <Text
            style={{ fontSize: 20, fontWeight: '700', color: '#1F2937', flex: 1, marginRight: 8 }}
            numberOfLines={2}
          >
            {p.product_name}
          </Text>
          <StockBadge
            quantity={p.quantity}
            minimumLevel={p.minimum_stock_level}
          />
        </View>

        {/* Category badge */}
        {p.category_id && (
          <View
            style={{
              alignSelf: 'flex-start',
              backgroundColor: '#EFF6FF',
              borderRadius: 9999,
              paddingHorizontal: 10,
              paddingVertical: 3,
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: 12, color: '#3B82F6', fontWeight: '500' }}>
              {p.category_id}
            </Text>
          </View>
        )}

        {p.description ? (
          <Text style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>
            {p.description}
          </Text>
        ) : null}
      </SectionCard>

      {/* ---- PRODUCT INFO CARD ---- */}
      <SectionCard title="Product Info">
        <InfoRow label="SKU">
          <TouchableOpacity
            onPress={() =>
              Alert.alert('Copied', `SKU "${p.sku ?? ''}" copied (simulated)`)
            }
          >
            <Text style={{ fontSize: 13, color: '#1F2937', fontWeight: '500' }}>
              {p.sku ?? '—'}{' '}
              <Text style={{ color: '#3B82F6' }}>📋</Text>
            </Text>
          </TouchableOpacity>
        </InfoRow>

        <InfoRow label="Barcode">
          <TouchableOpacity
            onPress={() =>
              Alert.alert('Copied', `Barcode "${p.barcode ?? ''}" copied (simulated)`)
            }
          >
            <Text style={{ fontSize: 13, color: '#1F2937', fontWeight: '500' }}>
              {p.barcode ?? '—'}{' '}
              {p.barcode ? <Text style={{ color: '#3B82F6' }}>📋</Text> : null}
            </Text>
          </TouchableOpacity>
        </InfoRow>

        <InfoRow label="Unit of Measure">
          <Text style={{ fontSize: 13, color: '#1F2937' }}>
            {p.unit_of_measure}
          </Text>
        </InfoRow>

        <InfoRow label="Expiry Date">
          <Text
            style={{
              fontSize: 13,
              color: isExpiringSoon(p.expiry_date) ? '#EF4444' : '#1F2937',
              fontWeight: isExpiringSoon(p.expiry_date) ? '600' : '400',
            }}
          >
            {p.expiry_date ? formatDate(p.expiry_date) : '—'}
            {isExpiringSoon(p.expiry_date) ? ' ⚠️' : ''}
          </Text>
        </InfoRow>
      </SectionCard>

      {/* ---- PRICING CARD ---- */}
      <SectionCard title="Pricing">
        <InfoRow label="Buying Price">
          <PriceDisplay
            amount={p.buying_price}
            currency={p.currency as 'USD' | 'ZWG'}
            size="sm"
          />
        </InfoRow>

        <InfoRow label="Selling Price">
          <PriceDisplay
            amount={p.selling_price}
            currency={p.currency as 'USD' | 'ZWG'}
            size="sm"
          />
        </InfoRow>

        <InfoRow label="Profit Margin">
          <Text
            style={{ fontSize: 13, color: marginColor, fontWeight: '600' }}
          >
            {`${margin.percentage.toFixed(2)}% (${marginPositive ? '+' : ''}$${margin.amount.toFixed(2)})`}
          </Text>
        </InfoRow>
      </SectionCard>

      {/* ---- STOCK CARD ---- */}
      <SectionCard title="Stock">
        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          <Text style={{ fontSize: 36, fontWeight: '700', color: '#1F2937' }}>
            {p.quantity}
          </Text>
          <Text style={{ fontSize: 13, color: '#6B7280', marginBottom: 6 }}>
            {p.unit_of_measure}
          </Text>
          <StockBadge
            quantity={p.quantity}
            minimumLevel={p.minimum_stock_level}
          />
        </View>
        <InfoRow label="Minimum Level">
          <Text style={{ fontSize: 13, color: '#1F2937' }}>
            {p.minimum_stock_level} {p.unit_of_measure}
          </Text>
        </InfoRow>
      </SectionCard>

      {/* ---- METADATA CARD ---- */}
      <SectionCard title="Metadata">
        <InfoRow label="Created">
          <Text style={{ fontSize: 13, color: '#1F2937' }}>
            {formatDate(p.created_at)}
          </Text>
        </InfoRow>
        <InfoRow label="Last Updated">
          <Text style={{ fontSize: 13, color: '#1F2937' }}>
            {formatDate(p.updated_at)}
          </Text>
        </InfoRow>
        <InfoRow label="Active">
          <Text
            style={{
              fontSize: 13,
              color: p.is_active ? '#10B981' : '#EF4444',
              fontWeight: '600',
            }}
          >
            {p.is_active ? 'Yes' : 'No (Archived)'}
          </Text>
        </InfoRow>
      </SectionCard>

      {/* ---- STOCK HISTORY ---- */}
      <TouchableOpacity
        onPress={handleToggleHistory}
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 2,
          elevation: 1,
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: '700', color: '#374151' }}>
          Stock History
        </Text>
        <Text style={{ fontSize: 18, color: '#6B7280' }}>
          {historyExpanded ? '▲' : '▼'}
        </Text>
      </TouchableOpacity>

      {historyExpanded && (
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            padding: 16,
            marginBottom: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 1,
          }}
        >
          {movLoading ? (
            <ActivityIndicator color="#3B82F6" />
          ) : movements.length === 0 ? (
            <Text style={{ color: '#9CA3AF', textAlign: 'center', fontSize: 14 }}>
              No movements recorded
            </Text>
          ) : (
            movements.map((m: any, idx: number) => (
              <View
                key={m.id ?? idx}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingVertical: 8,
                  borderBottomWidth: idx < movements.length - 1 ? 1 : 0,
                  borderBottomColor: '#F3F4F6',
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, color: '#1F2937', fontWeight: '500' }}>
                    {formatMovementType(m.movement_type ?? '')}
                  </Text>
                  <Text style={{ fontSize: 11, color: '#6B7280', marginTop: 1 }}>
                    {formatDate(m.movement_date ?? m.created_at)}
                    {m.reason ? ` · ${m.reason}` : ''}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '700',
                    color: (m.quantity_changed ?? 0) >= 0 ? '#10B981' : '#EF4444',
                  }}
                >
                  {(m.quantity_changed ?? 0) > 0
                    ? `+${m.quantity_changed}`
                    : String(m.quantity_changed)}
                </Text>
              </View>
            ))
          )}
        </View>
      )}

      {/* ---- ACTION BUTTONS ---- */}
      <View style={{ gap: 10, marginTop: 8 }}>
        {hasPermission('manage_products') && (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('ProductForm', { productId: p.id })
            }
            style={{
              backgroundColor: '#3B82F6',
              borderRadius: 10,
              padding: 14,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '600', fontSize: 15 }}>
              ✏️ Edit Product
            </Text>
          </TouchableOpacity>
        )}

        {hasPermission('adjust_stock') && (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('StockAdjustment', { productId: p.id })
            }
            style={{
              backgroundColor: '#10B981',
              borderRadius: 10,
              padding: 14,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '600', fontSize: 15 }}>
              📦 Adjust Stock
            </Text>
          </TouchableOpacity>
        )}

        {hasPermission('manage_products') && (
          <TouchableOpacity
            onPress={handleArchive}
            style={{
              backgroundColor: '#FFF7ED',
              borderRadius: 10,
              padding: 14,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#F59E0B',
            }}
          >
            <Text style={{ color: '#D97706', fontWeight: '600', fontSize: 15 }}>
              🗄️ Archive Product
            </Text>
          </TouchableOpacity>
        )}

        {hasPermission('manage_products') && currentUser?.role === 'owner' && (
          <TouchableOpacity
            onPress={handleDelete}
            style={{
              backgroundColor: '#FEE2E2',
              borderRadius: 10,
              padding: 14,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#EF4444',
            }}
          >
            <Text style={{ color: '#DC2626', fontWeight: '600', fontSize: 15 }}>
              {deleteStep === 1
                ? '⚠️ Confirm Delete (tap again)'
                : '🗑️ Delete Product'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

export default ProductDetailScreen;
