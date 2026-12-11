/**
 * LowStockAlertsScreen
 *
 * Phase 4 — Wave 4: Inventory Management UI
 *
 * Shows all low-stock and out-of-stock alerts with filter toggle and
 * "Notify All" functionality.
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useStockStore } from '@/stores/stockStore';
import { useAuthStore } from '@/stores/authStore';
import * as alertService from '@/services/alertService';
import { AlertCard } from '@/components/inventory/AlertCard';
import type { LowStockAlert } from '@/types/inventory';

type FilterType = 'all' | 'out_of_stock' | 'low_stock';

export function LowStockAlertsScreen() {
  const navigation = useNavigation<any>();
  const { businessId } = useAuthStore();

  const {
    lowStockAlerts,
    outOfStockAlerts,
    alertCount,
    isLoading,
    loadLowStockAlerts,
  } = useStockStore();

  const [filter, setFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [notifyingAll, setNotifyingAll] = useState(false);

  useEffect(() => {
    if (businessId) {
      loadLowStockAlerts(businessId);
    }
  }, [businessId]); // eslint-disable-line react-hooks/exhaustive-deps

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (businessId) {
      await loadLowStockAlerts(businessId);
    }
    setRefreshing(false);
  }, [businessId, loadLowStockAlerts]);

  // All alerts sorted: critical first
  const allAlerts: LowStockAlert[] = [
    ...outOfStockAlerts,
    ...lowStockAlerts,
  ];

  const displayedAlerts =
    filter === 'out_of_stock'
      ? outOfStockAlerts
      : filter === 'low_stock'
      ? lowStockAlerts
      : allAlerts;

  const handleNotifyAll = useCallback(async () => {
    setNotifyingAll(true);
    try {
      const granted = await alertService.requestNotificationPermissions();
      if (!granted) {
        Alert.alert(
          'Permission Required',
          'TuckPro needs notification permission to send alerts. Please enable it in Settings.',
          [{ text: 'OK' }]
        );
        return;
      }
      for (const a of displayedAlerts) {
        await alertService.scheduleImmediateNotification(a);
      }
      Alert.alert('Notifications Sent', `Sent ${displayedAlerts.length} notification(s).`);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to send notifications');
    } finally {
      setNotifyingAll(false);
    }
  }, [displayedAlerts]);

  const handleReceiveStock = useCallback(
    (productId: string) => {
      navigation.navigate('StockReceiving', { productId });
    },
    [navigation]
  );

  const handleNotifyOne = useCallback(async (alert: LowStockAlert) => {
    const granted = await alertService.requestNotificationPermissions();
    if (!granted) {
      Alert.alert(
        'Permission Required',
        'Enable notifications in Settings to use this feature.'
      );
      return;
    }
    await alertService.scheduleImmediateNotification(alert);
    Alert.alert('Notification Sent', `Notification sent for "${alert.productName}".`);
  }, []);

  return (
    <View style={styles.container}>
      {/* Summary header */}
      <View style={styles.headerBar}>
        <Text style={styles.summaryText}>
          <Text style={styles.criticalCount}>{outOfStockAlerts.length} out of stock</Text>
          {'  ·  '}
          <Text style={styles.warningCount}>{lowStockAlerts.length} low stock</Text>
        </Text>
        <TouchableOpacity
          onPress={handleNotifyAll}
          disabled={notifyingAll || displayedAlerts.length === 0}
          style={[
            styles.notifyAllBtn,
            (notifyingAll || displayedAlerts.length === 0) && styles.disabledBtn,
          ]}
        >
          {notifyingAll ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.notifyAllBtnText}>🔔 Notify All</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Filter toggle */}
      <View style={styles.filterRow}>
        {(['all', 'out_of_stock', 'low_stock'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
          >
            <Text
              style={[
                styles.filterBtnText,
                filter === f && styles.filterBtnTextActive,
              ]}
            >
              {f === 'all'
                ? `All (${alertCount})`
                : f === 'out_of_stock'
                ? `Out of Stock (${outOfStockAlerts.length})`
                : `Low Stock (${lowStockAlerts.length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Alert list */}
      {isLoading && !refreshing && displayedAlerts.length === 0 ? (
        <View style={styles.centeredLoader}>
          <ActivityIndicator color="#3B82F6" size="large" />
        </View>
      ) : (
        <FlatList
          data={displayedAlerts}
          keyExtractor={(item) => item.productId}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item }) => (
            <AlertCard
              alert={item}
              onReceiveStock={handleReceiveStock}
              onNotify={handleNotifyOne}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>✅</Text>
              <Text style={styles.emptyText}>
                All products are adequately stocked
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  summaryText: { fontSize: 13, color: '#374151' },
  criticalCount: { color: '#DC2626', fontWeight: '700' },
  warningCount: { color: '#D97706', fontWeight: '700' },
  notifyAllBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
  },
  notifyAllBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  disabledBtn: { opacity: 0.5 },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterBtnActive: { backgroundColor: '#EFF6FF', borderColor: '#3B82F6' },
  filterBtnText: { fontSize: 12, color: '#6B7280', fontWeight: '500' },
  filterBtnTextActive: { color: '#3B82F6', fontWeight: '700' },
  listContent: { padding: 12 },
  centeredLoader: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  emptyState: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#6B7280', textAlign: 'center' },
});

export default LowStockAlertsScreen;
