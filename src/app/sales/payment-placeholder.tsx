/**
 * /sales/payment-placeholder
 *
 * Placeholder screen shown when the user taps "Proceed to Payment".
 * Displays the cart summary. Full payment flow arrives in Part 2.
 */

import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useCartStore } from '@/stores/cartStore';
import { formatCurrency } from '@/utils/currency';

export default function PaymentPlaceholderScreen() {
  const navigation = useNavigation<any>();
  const { items, currency, totals, saleDiscountInput } = useCartStore();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header badge */}
      <View style={styles.badge}>
        <Text style={styles.badgeText}>Part 2 — Coming Soon</Text>
      </View>

      <Text style={styles.title}>Payment</Text>
      <Text style={styles.subtitle}>
        Review your order below. Full payment processing arrives in Part 2.
      </Text>

      {/* Order summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.sectionTitle}>Order Summary</Text>

        {items.map((item) => (
          <View key={item.product.id} style={styles.lineRow}>
            <Text style={styles.lineName} numberOfLines={1}>
              {item.product.product_name}
            </Text>
            <Text style={styles.lineQty}>× {item.quantity}</Text>
            <Text style={styles.lineTotal}>
              {formatCurrency(item.lineTotal, currency)}
            </Text>
          </View>
        ))}

        <View style={styles.divider} />

        <TotalsRow label="Subtotal" value={formatCurrency(totals.subtotal, currency)} />

        {totals.saleDiscount > 0 && (
          <TotalsRow
            label="Discount"
            value={`−${formatCurrency(totals.saleDiscount, currency)}`}
            valueStyle={{ color: '#EF4444' }}
          />
        )}

        <View style={styles.divider} />

        <TotalsRow
          label="Total Payable"
          value={formatCurrency(totals.totalPayable, currency)}
          labelStyle={styles.totalLabel}
          valueStyle={styles.totalValue}
        />
      </View>

      {/* Info box */}
      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          💡  Payment method selection, receipt generation, and automatic stock
          deduction will be implemented in Phase 5 Part 2.
        </Text>
      </View>

      {/* Back button */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel="Back to sales screen"
      >
        <Text style={styles.backBtnText}>← Back to Cart</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function TotalsRow({
  label,
  value,
  labelStyle,
  valueStyle,
}: {
  label: string;
  value: string;
  labelStyle?: object;
  valueStyle?: object;
}) {
  return (
    <View style={styles.lineRow}>
      <Text style={[styles.totalsLabel, labelStyle]}>{label}</Text>
      <Text style={[styles.totalsValue, valueStyle]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#F9FAFB',
    flexGrow: 1,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 16,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
    lineHeight: 20,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 8,
  },
  lineName: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  lineQty: {
    fontSize: 13,
    color: '#6B7280',
    minWidth: 36,
    textAlign: 'right',
  },
  lineTotal: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    minWidth: 80,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 8,
  },
  totalsLabel: {
    flex: 1,
    fontSize: 14,
    color: '#6B7280',
  },
  totalsValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#10B981',
  },
  infoBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 24,
  },
  infoText: {
    fontSize: 13,
    color: '#1D4ED8',
    lineHeight: 19,
  },
  backBtn: {
    height: 50,
    borderRadius: 10,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
