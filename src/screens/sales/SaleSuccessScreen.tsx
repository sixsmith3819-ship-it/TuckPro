/**
 * SaleSuccessScreen
 *
 * Phase 5 Part 2 — Checkout
 *
 * Post-sale confirmation screen. Receives a serialised SaleCommitResult
 * via route.params.result. Back navigation is disabled — the user must
 * choose "New Sale" or "Done".
 */

import React from 'react';
import {
  Alert,
  Clipboard,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { formatCurrency } from '@/utils/currency';
import type { SaleCommitResult } from '@/types/sales';

const METHOD_LABELS: Record<string, string> = {
  cash:         'Cash',
  mobile_money: 'Mobile Money',
  card:         'Card',
  other:        'Other',
};

const METHOD_ICONS: Record<string, string> = {
  cash:         '💵',
  mobile_money: '📱',
  card:         '💳',
  other:        '🧾',
};

// ============================================================================
// SCREEN
// ============================================================================

export function SaleSuccessScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  // Parse the result passed as a JSON route param
  let result: SaleCommitResult;
  try {
    result = JSON.parse(route.params?.result ?? '{}') as SaleCommitResult;
  } catch {
    // Should never happen — navigate home if data is corrupt
    navigation.navigate('index');
    return null;
  }

  // ── Copy transaction number ────────────────────────────────────
  const handleCopyTxn = () => {
    Clipboard.setString(result.transactionNumber);
    Alert.alert('Copied', `${result.transactionNumber} copied to clipboard.`, [
      { text: 'OK' },
    ]);
  };

  // ── Navigation actions ─────────────────────────────────────────
  const handleNewSale = () => {
    // Cart already cleared by CheckoutScreen — go to sales root
    navigation.navigate('sales/index');
  };

  const handleDone = () => {
    navigation.navigate('index');
  };

  // ── Formatted sale date/time ───────────────────────────────────
  const formattedDate = (() => {
    try {
      const d = new Date(result.saleDate);
      return d.toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
      });
    } catch {
      return result.saleDate;
    }
  })();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* ── Success indicator ── */}
      <View style={styles.successCircle}>
        <Text style={styles.successIcon}>✓</Text>
      </View>
      <Text style={styles.title}>Sale Complete</Text>
      <Text style={styles.subtitle}>Transaction recorded successfully</Text>

      {/* ── Transaction number ── */}
      <TouchableOpacity
        onPress={handleCopyTxn}
        style={styles.txnCard}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={`Transaction number ${result.transactionNumber}. Tap to copy.`}
      >
        <Text style={styles.txnLabel}>Transaction Number</Text>
        <View style={styles.txnRow}>
          <Text style={styles.txnNumber}>{result.transactionNumber}</Text>
          <Text style={styles.copyHint}>Copy</Text>
        </View>
      </TouchableOpacity>

      {/* ── Sale details card ── */}
      <View style={styles.detailsCard}>
        {/* Total */}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Paid</Text>
          <Text style={styles.totalValue}>
            {formatCurrency(result.totalAmount, result.currency)}
          </Text>
        </View>

        <View style={styles.divider} />

        <DetailRow label="Date"   value={formattedDate} />
        <DetailRow
          label="Items"
          value={`${result.itemCount} product${result.itemCount !== 1 ? 's' : ''} · ${result.unitCount} unit${result.unitCount !== 1 ? 's' : ''}`}
        />
        <DetailRow label="Status" value={<StatusBadge status={result.paymentStatus} />} />

        <View style={styles.divider} />

        {/* Payment breakdown */}
        <Text style={styles.paymentTitle}>Payment</Text>
        {result.legs && result.legs.length > 0 ? (
          result.legs.map((leg, idx) => (
            <View key={idx} style={styles.paymentRow}>
              <Text style={styles.paymentMethod}>
                {METHOD_ICONS[leg.method] ?? ''}{' '}
                {METHOD_LABELS[leg.method] ?? leg.method}
              </Text>
              <Text style={styles.paymentAmount}>
                {formatCurrency(leg.amountMinor, result.currency)}
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.paymentRow}>
            <Text style={styles.paymentMethod}>
              {METHOD_ICONS[result.primaryMethod] ?? ''}{' '}
              {METHOD_LABELS[result.primaryMethod] ?? result.primaryMethod}
            </Text>
            <Text style={styles.paymentAmount}>
              {formatCurrency(result.totalAmount, result.currency)}
            </Text>
          </View>
        )}
      </View>

      {/* ── Action buttons ── */}
      <TouchableOpacity
        onPress={handleNewSale}
        style={styles.newSaleBtn}
        accessibilityRole="button"
        accessibilityLabel="Start a new sale"
      >
        <Text style={styles.newSaleBtnText}>+ New Sale</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleDone}
        style={styles.doneBtn}
        accessibilityRole="button"
        accessibilityLabel="Done — go to home"
      >
        <Text style={styles.doneBtnText}>Done</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ── Status Badge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: SaleCommitResult['paymentStatus'] }) {
  const config: Record<
    SaleCommitResult['paymentStatus'],
    { label: string; bg: string; text: string; icon: string }
  > = {
    paid:    { label: 'Paid',    bg: '#D1FAE5', text: '#065F46', icon: '✓' },
    partial: { label: 'Partial', bg: '#FEF3C7', text: '#92400E', icon: '⚠' },
    unpaid:  { label: 'Unpaid',  bg: '#FEE2E2', text: '#B91C1C', icon: '!' },
  };
  const c = config[status] ?? config.paid;

  return (
    <View
      style={{
        backgroundColor: c.bg,
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 3,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ color: c.text, fontSize: 12, fontWeight: '700' }}>
        {c.icon}  {c.label}
      </Text>
    </View>
  );
}

// ── Detail Row ────────────────────────────────────────────────────────────────

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | React.ReactNode;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      {typeof value === 'string' ? (
        <Text style={styles.detailValue}>{value}</Text>
      ) : (
        value
      )}
    </View>
  );
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#F9FAFB',
    alignItems: 'stretch',
    gap: 14,
    paddingBottom: 40,
  },
  // Success indicator
  successCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#10B981',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  successIcon: { fontSize: 36, color: '#FFFFFF', fontWeight: '700' },
  title:     { fontSize: 24, fontWeight: '800', color: '#1F2937', textAlign: 'center' },
  subtitle:  { fontSize: 14, color: '#6B7280', textAlign: 'center', marginTop: -6 },
  // Transaction number
  txnCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#10B981',
    gap: 4,
  },
  txnLabel:  { fontSize: 11, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 0.5 },
  txnRow:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  txnNumber: { fontSize: 17, fontWeight: '700', color: '#1F2937', letterSpacing: 0.5 },
  copyHint:  { fontSize: 13, color: '#10B981', fontWeight: '600' },
  // Details card
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 2,
    elevation: 2,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  totalValue: { fontSize: 22, fontWeight: '800', color: '#10B981' },
  divider:   { height: 1, backgroundColor: '#E5E7EB', marginVertical: 2 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  detailLabel: { fontSize: 13, color: '#6B7280' },
  detailValue: { fontSize: 13, fontWeight: '500', color: '#1F2937' },
  paymentTitle: { fontSize: 13, fontWeight: '700', color: '#374151', marginTop: 2 },
  paymentRow:  { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  paymentMethod: { fontSize: 13, color: '#374151' },
  paymentAmount: { fontSize: 13, fontWeight: '600', color: '#1F2937' },
  // Action buttons
  newSaleBtn: {
    height: 54,
    borderRadius: 12,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newSaleBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  doneBtn: {
    height: 54,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
  },
  doneBtnText: { color: '#374151', fontSize: 16, fontWeight: '600' },
});

export default SaleSuccessScreen;
