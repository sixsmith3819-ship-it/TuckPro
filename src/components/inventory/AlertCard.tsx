/**
 * AlertCard
 *
 * Phase 4 — Wave 4: Inventory Management UI
 *
 * Displays a single low-stock / out-of-stock alert with action buttons.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { LowStockAlert } from '@/types/inventory';

export interface AlertCardProps {
  alert: LowStockAlert;
  onReceiveStock: (productId: string) => void;
  onNotify: (alert: LowStockAlert) => void;
}

export function AlertCard({ alert, onReceiveStock, onNotify }: AlertCardProps) {
  const isCritical = alert.severity === 'critical';

  return (
    <View
      style={[
        styles.card,
        isCritical ? styles.cardCritical : styles.cardWarning,
      ]}
    >
      <View style={styles.row}>
        {/* Severity icon */}
        <Text style={[styles.icon, isCritical ? styles.iconCritical : styles.iconWarning]}>
          {isCritical ? '✗' : '⚠'}
        </Text>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.productName} numberOfLines={1}>
            {alert.productName}
          </Text>
          <Text style={styles.stockDetail}>
            {`Current: ${alert.currentQuantity} ${alert.unit}  |  Minimum: ${alert.minimumLevel}`}
          </Text>
          <Text style={styles.suggestedRestock}>
            {`Suggested restock: ${alert.suggestedRestock} ${alert.unit}`}
          </Text>
        </View>
      </View>

      {/* Action buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() => onReceiveStock(alert.productId)}
          style={styles.receiveBtn}
        >
          <Text style={styles.receiveBtnText}>Receive Stock</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => onNotify(alert)}
          style={styles.notifyBtn}
        >
          <Text style={styles.notifyBtnText}>Notify</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  cardCritical: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  cardWarning: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  icon: {
    fontSize: 20,
    fontWeight: '700',
    marginRight: 10,
    marginTop: 1,
  },
  iconCritical: { color: '#DC2626' },
  iconWarning: { color: '#D97706' },
  info: { flex: 1 },
  productName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 3,
  },
  stockDetail: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  suggestedRestock: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  receiveBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    alignItems: 'center',
  },
  receiveBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3B82F6',
  },
  notifyBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    alignItems: 'center',
  },
  notifyBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
});

export default AlertCard;
