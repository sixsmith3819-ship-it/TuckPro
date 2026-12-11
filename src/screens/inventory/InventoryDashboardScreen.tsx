/**
 * InventoryDashboardScreen
 *
 * Phase 4 — Wave 3A: Inventory Management UI
 *
 * Shows dashboard metrics, quick-action buttons, and a recent-activity
 * feed. Responsive: xs/sm → 2-col metric grid, md+ → 3-col grid.
 */

import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useStockStore } from '@/stores/stockStore';
import { useAuthStore } from '@/stores/authStore';
import { formatCurrency } from '@/utils/currency';
import { MetricCard } from '@/components/inventory/MetricCard';

// ============================================================================
// HELPERS
// ============================================================================

function formatMovementType(raw: string): string {
  return raw
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function formatQtyChange(qty: number): string {
  if (qty > 0) return `+${qty}`;
  return String(qty);
}

// ============================================================================
// SKELETON PLACEHOLDER
// ============================================================================

function SkeletonCard({ width }: { width: string | number }) {
  return (
    <View
      style={{
        width,
        height: 90,
        backgroundColor: '#E5E7EB',
        borderRadius: 12,
        marginBottom: 12,
        opacity: 0.5,
      }}
    />
  );
}

// ============================================================================
// QUICK ACTION BUTTON
// ============================================================================

interface QuickActionProps {
  icon: string;
  label: string;
  onPress: () => void;
  badge?: number;
}

function QuickActionButton({ icon, label, onPress, badge }: QuickActionProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        width: '31%',
        backgroundColor: '#EFF6FF',
        borderRadius: 10,
        padding: 12,
        alignItems: 'center',
        marginBottom: 10,
        position: 'relative',
      }}
      activeOpacity={0.8}
    >
      {badge !== undefined && badge > 0 && (
        <View
          style={{
            position: 'absolute',
            top: 6,
            right: 6,
            backgroundColor: '#EF4444',
            borderRadius: 10,
            minWidth: 18,
            height: 18,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 3,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>
            {badge > 99 ? '99+' : badge}
          </Text>
        </View>
      )}
      <Text style={{ fontSize: 22, marginBottom: 4 }}>{icon}</Text>
      <Text
        style={{ fontSize: 11, color: '#1D4ED8', fontWeight: '600', textAlign: 'center' }}
        numberOfLines={2}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ============================================================================
// SCREEN
// ============================================================================

export function InventoryDashboardScreen() {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();

  const { currentUser, businessId, permissions } = useAuthStore();
  const hasPermission = useCallback(
    (perm: string) =>
      currentUser?.role === 'owner' || permissions?.[perm] === true,
    [currentUser, permissions]
  );

  const {
    dashboardMetrics,
    isLoading: invLoading,
    error: invError,
    loadDashboardMetrics,
  } = useInventoryStore();

  const {
    lowStockAlerts,
    outOfStockAlerts,
    alertCount,
    recentMovements,
    isLoading: stockLoading,
    error: stockError,
    loadLowStockAlerts,
    loadRecentMovements,
  } = useStockStore();

  const isLoading = invLoading || stockLoading;
  const error = invError ?? stockError;

  const loadAll = useCallback(() => {
    if (!businessId) return;
    loadDashboardMetrics(businessId);
    loadLowStockAlerts(businessId);
    loadRecentMovements(businessId);
  }, [businessId, loadDashboardMetrics, loadLowStockAlerts, loadRecentMovements]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ---- Responsive column widths ----
  const isWide = width >= 641;
  const cardWidth = isWide ? '31%' : '48%';

  // ---- Metric values ----
  const totalProducts = dashboardMetrics?.totalProducts ?? 0;
  const totalStockUnits = dashboardMetrics?.totalStockUnits ?? 0;
  const stockValueUSD = dashboardMetrics?.stockValue?.USD ?? 0;
  const lowStockCount = dashboardMetrics?.lowStockCount ?? 0;
  const outOfStockCount = dashboardMetrics?.outOfStockCount ?? 0;

  // ---- Render helpers ----
  const renderSkeletons = () => (
    <View
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <SkeletonCard key={i} width={cardWidth} />
      ))}
    </View>
  );

  const displayedMovements = recentMovements.slice(0, 10);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#F9FAFB' }}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={loadAll} />
      }
    >
      {/* Page title */}
      <Text
        style={{
          fontSize: 22,
          fontWeight: '700',
          color: '#1F2937',
          marginBottom: 4,
        }}
      >
        Inventory
      </Text>
      <Text
        style={{ fontSize: 13, color: '#6B7280', marginBottom: 20 }}
      >
        {businessId ? 'Business overview' : 'No business loaded'}
      </Text>

      {/* Error banner */}
      {error ? (
        <View
          style={{
            backgroundColor: '#FEE2E2',
            borderRadius: 8,
            padding: 12,
            marginBottom: 16,
          }}
        >
          <Text style={{ color: '#B91C1C', fontSize: 13 }}>{error}</Text>
        </View>
      ) : null}

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 1 — Metrics                                                 */}
      {/* ------------------------------------------------------------------ */}
      <Text
        style={{ fontSize: 15, fontWeight: '600', color: '#374151', marginBottom: 10 }}
      >
        Overview
      </Text>

      {isLoading && !dashboardMetrics ? (
        renderSkeletons()
      ) : (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            marginBottom: 24,
          }}
        >
          <MetricCard
            label="Total Products"
            value={totalProducts}
            icon="📦"
            severity="normal"
            style={{ width: cardWidth, marginBottom: 10 }}
          />
          <MetricCard
            label="Stock Units"
            value={totalStockUnits.toFixed(1)}
            icon="🗂️"
            severity="normal"
            style={{ width: cardWidth, marginBottom: 10 }}
          />
          <MetricCard
            label="Stock Value (USD)"
            value={formatCurrency(stockValueUSD, 'USD')}
            icon="💵"
            severity="normal"
            style={{ width: cardWidth, marginBottom: 10 }}
          />
          <MetricCard
            label="Low Stock"
            value={lowStockCount}
            icon="⚠️"
            severity="warning"
            badge={lowStockCount}
            onPress={() => navigation.navigate('LowStockAlerts')}
            style={{ width: cardWidth, marginBottom: 10 }}
          />
          <MetricCard
            label="Out of Stock"
            value={outOfStockCount}
            icon="🚫"
            severity="critical"
            badge={outOfStockCount}
            onPress={() => navigation.navigate('LowStockAlerts')}
            style={{ width: cardWidth, marginBottom: 10 }}
          />
        </View>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 2 — Quick Actions                                           */}
      {/* ------------------------------------------------------------------ */}
      <Text
        style={{ fontSize: 15, fontWeight: '600', color: '#374151', marginBottom: 10 }}
      >
        Quick Actions
      </Text>

      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          marginBottom: 24,
        }}
      >
        {hasPermission('register_product') && (
          <QuickActionButton
            icon="➕"
            label="Add Product"
            onPress={() => navigation.navigate('ProductForm')}
          />
        )}
        {hasPermission('receive_stock') && (
          <QuickActionButton
            icon="📥"
            label="Receive Stock"
            onPress={() => navigation.navigate('StockReceiving')}
          />
        )}
        {hasPermission('adjust_stock') && (
          <QuickActionButton
            icon="✏️"
            label="Adjust Stock"
            onPress={() => navigation.navigate('StockAdjustment')}
          />
        )}
        {hasPermission('view_products') && (
          <QuickActionButton
            icon="📷"
            label="Scan Barcode"
            onPress={() => navigation.navigate('BarcodeScanner')}
          />
        )}
        {hasPermission('register_product') && (
          <QuickActionButton
            icon="📊"
            label="Import CSV"
            onPress={() => navigation.navigate('BulkImport')}
          />
        )}
        {hasPermission('view_products') && (
          <QuickActionButton
            icon="🔔"
            label="View Alerts"
            onPress={() => navigation.navigate('LowStockAlerts')}
            badge={alertCount}
          />
        )}
      </View>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 3 — Recent Activity                                         */}
      {/* ------------------------------------------------------------------ */}
      <Text
        style={{ fontSize: 15, fontWeight: '600', color: '#374151', marginBottom: 10 }}
      >
        Recent Activity
      </Text>

      <View
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          overflow: 'hidden',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 2,
          elevation: 1,
        }}
      >
        {displayedMovements.length === 0 ? (
          <View style={{ padding: 24, alignItems: 'center' }}>
            <Text style={{ color: '#9CA3AF', fontSize: 14 }}>
              No recent activity
            </Text>
          </View>
        ) : (
          displayedMovements.map((movement: any, index: number) => (
            <View
              key={movement.id ?? index}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderBottomWidth: index < displayedMovements.length - 1 ? 1 : 0,
                borderBottomColor: '#F3F4F6',
              }}
            >
              {/* Left: product + type */}
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text
                  style={{ fontSize: 13, fontWeight: '600', color: '#1F2937' }}
                  numberOfLines={1}
                >
                  {movement.product_name ?? 'Unknown Product'}
                </Text>
                <Text style={{ fontSize: 11, color: '#6B7280', marginTop: 1 }}>
                  {formatMovementType(movement.movement_type ?? '')}
                  {movement.user_full_name ? ` · ${movement.user_full_name}` : ''}
                </Text>
              </View>

              {/* Right: qty change */}
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '700',
                  color:
                    (movement.quantity_changed ?? 0) >= 0 ? '#10B981' : '#EF4444',
                }}
              >
                {formatQtyChange(movement.quantity_changed ?? 0)}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default InventoryDashboardScreen;
