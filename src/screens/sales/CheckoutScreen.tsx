/**
 * CheckoutScreen
 *
 * Phase 5 Part 2 — Checkout
 *
 * Collects payment method(s) and amounts, runs pre-validation, commits
 * the sale atomically, then navigates to SaleSuccessScreen.
 *
 * Layout:
 *   - Phone  (< 768 px): single-column ScrollView
 *   - Tablet (≥ 768 px): two-column — order summary left, payment right
 *
 * Reads cart data from useCartStore() — no route params required.
 */

import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { commitSale, validateStockBeforeCommit } from '@/services/saleService';
import { formatCurrency } from '@/utils/currency';
import type {
  CheckoutFormData,
  InsufficientStockItem,
  PaymentLeg,
} from '@/types/sales';
import { InsufficientStockError } from '@/types/sales';

// ============================================================================
// CONSTANTS
// ============================================================================

type MethodKey = PaymentLeg['method'];

const METHOD_ORDER: MethodKey[] = ['cash', 'mobile_money', 'card', 'other'];

const METHOD_LABELS: Record<MethodKey, string> = {
  cash:         'Cash',
  mobile_money: 'Mobile Money',
  card:         'Card',
  other:        'Other',
};

const METHOD_ICONS: Record<MethodKey, string> = {
  cash:         '💵',
  mobile_money: '📱',
  card:         '💳',
  other:        '🧾',
};

const TABLET_BREAKPOINT = 768;

// ============================================================================
// SCREEN
// ============================================================================

export function CheckoutScreen() {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const isTablet = width >= TABLET_BREAKPOINT;

  const { currentUser, businessId } = useAuthStore();
  const {
    items,
    currency,
    totals,
    getSaleFormData,
    clearCart,
    removeItem,
    setQuantity,
  } = useCartStore();

  // ── Redirect if cart is empty ──────────────────────────────────
  if (items.length === 0) {
    // Edge-case: user navigated here directly with no cart items
    setTimeout(() => navigation.replace('sales/index'), 0);
    return null;
  }

  // ── Local state ────────────────────────────────────────────────
  // Map: method → user-entered major-unit string
  const [amounts, setAmounts] = useState<Partial<Record<MethodKey, string>>>({
    cash: (totals.totalPayable / 100).toFixed(2), // default cash = full total
  });
  const [activeMethods, setActiveMethods] = useState<Set<MethodKey>>(
    new Set<MethodKey>(['cash'])
  );
  const [isPartial, setIsPartial]     = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError]  = useState<string | null>(null);

  // ── Derived values ─────────────────────────────────────────────
  const legs: PaymentLeg[] = useMemo(
    () =>
      [...activeMethods]
        .map((method) => ({
          method,
          amountMinor: Math.round((parseFloat(amounts[method] ?? '0') || 0) * 100),
        }))
        .filter((l) => l.amountMinor > 0),
    [activeMethods, amounts]
  );

  const amountTendered = legs.reduce((s, l) => s + l.amountMinor, 0);
  const balance        = totals.totalPayable - amountTendered;
  const changeDue      = activeMethods.has('cash') && amountTendered > totals.totalPayable
    ? amountTendered - totals.totalPayable
    : 0;
  const canConfirm     = legs.length > 0 &&
    (amountTendered >= totals.totalPayable || isPartial);

  // ── Method toggle ──────────────────────────────────────────────
  const toggleMethod = useCallback(
    (method: MethodKey) => {
      if (activeMethods.has(method)) {
        // Removing — confirm if amount is set
        const existing = parseFloat(amounts[method] ?? '0') || 0;
        const doRemove = () => {
          const next = new Set(activeMethods);
          next.delete(method);
          setActiveMethods(next);
          setAmounts((prev) => { const n = { ...prev }; delete n[method]; return n; });
        };

        if (existing > 0 && activeMethods.size > 1) {
          Alert.alert(
            'Remove Payment Method',
            `Remove ${METHOD_LABELS[method]}?`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Remove', style: 'destructive', onPress: doRemove },
            ]
          );
        } else {
          doRemove();
        }
      } else {
        // Adding — default to remaining balance
        const remaining = Math.max(0, balance / 100);
        const next = new Set(activeMethods);
        next.add(method);
        setActiveMethods(next);
        setAmounts((prev) => ({
          ...prev,
          [method]: remaining > 0 ? remaining.toFixed(2) : '',
        }));
      }
    },
    [activeMethods, amounts, balance]
  );

  // ── Insufficient stock resolution ─────────────────────────────
  const resolveInsufficientStock = useCallback(
    (badItems: InsufficientStockItem[]) => {
      for (const bad of badItems) {
        if (bad.available <= 0) {
          removeItem(bad.productId);
        } else {
          setQuantity(bad.productId, bad.available);
        }
      }
    },
    [removeItem, setQuantity]
  );

  const handleInsufficientStock = useCallback(
    (err: InsufficientStockError) => {
      const details = err.items
        .map(
          (i) =>
            `• ${i.productName}: need ${i.requested} ${i.unit}, only ${i.available} available`
        )
        .join('\n');
      Alert.alert(
        'Insufficient Stock',
        `Some items have less stock than your cart:\n\n${details}`,
        [
          {
            text: 'Edit Cart',
            style: 'cancel',
            onPress: () => navigation.goBack(),
          },
          {
            text: 'Remove Items',
            style: 'destructive',
            onPress: () => resolveInsufficientStock(err.items),
          },
        ]
      );
    },
    [navigation, resolveInsufficientStock]
  );

  // ── Confirm sale ───────────────────────────────────────────────
  const handleConfirm = useCallback(async () => {
    if (!businessId || !currentUser) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const checkoutData: CheckoutFormData = {
        saleFormData:     getSaleFormData(),
        legs,
        isPartialPayment: isPartial,
      };

      // 1. Pre-validate stock (re-reads DB quantities)
      await validateStockBeforeCommit(checkoutData);

      // 2. Atomic DB commit
      const result = await commitSale(businessId, currentUser.id, checkoutData);

      // 3. Clear cart (only after successful commit)
      clearCart();

      // 4. Navigate to success — replace so user cannot go back to payment
      navigation.replace('sales/sale-success', {
        result: JSON.stringify(result),
      });
    } catch (err) {
      if (err instanceof InsufficientStockError) {
        handleInsufficientStock(err);
      } else {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        console.error('[CHECKOUT] commitSale failed:', msg);
        setSubmitError('Sale could not be completed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [
    businessId,
    currentUser,
    getSaleFormData,
    legs,
    isPartial,
    clearCart,
    navigation,
    handleInsufficientStock,
  ]);

  // ── Render ─────────────────────────────────────────────────────
  const orderSummary = <OrderSummary currency={currency} totals={totals} items={items} />;
  const paymentPanel = (
    <PaymentPanel
      currency={currency}
      totalPayable={totals.totalPayable}
      activeMethods={activeMethods}
      amounts={amounts}
      amountTendered={amountTendered}
      balance={balance}
      changeDue={changeDue}
      isPartial={isPartial}
      onToggleMethod={toggleMethod}
      onAmountChange={(method, val) =>
        setAmounts((prev) => ({ ...prev, [method]: val }))
      }
      onTogglePartial={() => setIsPartial((p) => !p)}
    />
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#F3F4F6' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={80}
    >
      {isTablet ? (
        // ── Tablet: two columns ──────────────────────────────────
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <ScrollView
            style={{ flex: 2 }}
            contentContainerStyle={styles.columnContent}
          >
            {orderSummary}
          </ScrollView>
          <ScrollView
            style={{ flex: 3, borderLeftWidth: 1, borderLeftColor: '#E5E7EB' }}
            contentContainerStyle={styles.columnContent}
          >
            {paymentPanel}
            {submitError && <ErrorBanner message={submitError} />}
            <ConfirmButton
              canConfirm={canConfirm}
              isSubmitting={isSubmitting}
              onPress={handleConfirm}
            />
          </ScrollView>
        </View>
      ) : (
        // ── Phone: single column ─────────────────────────────────
        <ScrollView contentContainerStyle={styles.singleColumn}>
          {orderSummary}
          {paymentPanel}
          {submitError && <ErrorBanner message={submitError} />}
          <ConfirmButton
            canConfirm={canConfirm}
            isSubmitting={isSubmitting}
            onPress={handleConfirm}
          />
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

// ── Order Summary ─────────────────────────────────────────────────────────────

function OrderSummary({
  currency,
  totals,
  items,
}: {
  currency: 'USD' | 'ZWG';
  totals: ReturnType<typeof useCartStore>['totals'];
  items: ReturnType<typeof useCartStore>['items'];
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Order Summary</Text>

      <Text style={styles.itemCountLabel}>
        {totals.itemCount} product{totals.itemCount !== 1 ? 's' : ''} ·{' '}
        {totals.unitCount} unit{totals.unitCount !== 1 ? 's' : ''}
      </Text>

      {/* Line items */}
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

      {/* Subtotal */}
      <SummaryRow label="Subtotal" value={formatCurrency(totals.subtotal, currency)} />

      {/* Discount — only shown when > 0 */}
      {totals.saleDiscount > 0 && (
        <SummaryRow
          label="Discount"
          value={`−${formatCurrency(totals.saleDiscount, currency)}`}
          valueStyle={{ color: '#EF4444' }}
        />
      )}

      <View style={styles.divider} />

      {/* Total payable — prominent */}
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total Payable</Text>
        <Text style={styles.totalValue}>
          {formatCurrency(totals.totalPayable, currency)}
        </Text>
      </View>
    </View>
  );
}

// ── Payment Panel ─────────────────────────────────────────────────────────────

function PaymentPanel({
  currency,
  totalPayable,
  activeMethods,
  amounts,
  amountTendered,
  balance,
  changeDue,
  isPartial,
  onToggleMethod,
  onAmountChange,
  onTogglePartial,
}: {
  currency: 'USD' | 'ZWG';
  totalPayable: number;
  activeMethods: Set<MethodKey>;
  amounts: Partial<Record<MethodKey, string>>;
  amountTendered: number;
  balance: number;
  changeDue: number;
  isPartial: boolean;
  onToggleMethod: (m: MethodKey) => void;
  onAmountChange: (m: MethodKey, val: string) => void;
  onTogglePartial: () => void;
}) {
  const paid = amountTendered >= totalPayable;

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Payment Method</Text>

      {/* Method toggle buttons — 2 × 2 grid */}
      <View style={styles.methodGrid}>
        {METHOD_ORDER.map((method) => {
          const active = activeMethods.has(method);
          return (
            <TouchableOpacity
              key={method}
              onPress={() => onToggleMethod(method)}
              style={[styles.methodBtn, active && styles.methodBtnActive]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: active }}
              accessibilityLabel={METHOD_LABELS[method]}
            >
              <Text style={styles.methodIcon}>{METHOD_ICONS[method]}</Text>
              <Text style={[styles.methodLabel, active && styles.methodLabelActive]}>
                {METHOD_LABELS[method]}
              </Text>
              {active && <Text style={styles.methodCheck}>✓</Text>}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Amount inputs for each active method */}
      {METHOD_ORDER.filter((m) => activeMethods.has(m)).map((method) => (
        <View key={method} style={styles.amountRow}>
          <Text style={styles.amountLabel}>{METHOD_LABELS[method]}</Text>
          <View style={styles.amountInputWrap}>
            <Text style={styles.currencyPrefix}>$</Text>
            <TextInput
              value={amounts[method] ?? ''}
              onChangeText={(v) => onAmountChange(method, v)}
              keyboardType="decimal-pad"
              selectTextOnFocus
              placeholder="0.00"
              placeholderTextColor="#9CA3AF"
              style={styles.amountInput}
              accessibilityLabel={`${METHOD_LABELS[method]} amount`}
            />
            <Text style={styles.currencySuffix}>{currency}</Text>
          </View>
        </View>
      ))}

      {/* Running totals */}
      <View style={styles.divider} />

      <SummaryRow
        label="Tendered"
        value={formatCurrency(amountTendered, currency)}
        valueStyle={{ color: '#1F2937', fontWeight: '600' }}
      />

      {paid ? (
        <View style={styles.paidBadge}>
          <Text style={styles.paidBadgeText}>✓  Paid in full</Text>
        </View>
      ) : (
        <SummaryRow
          label="Balance"
          value={formatCurrency(Math.abs(balance), currency)}
          valueStyle={{ color: '#EF4444', fontWeight: '600' }}
        />
      )}

      {/* Change due — only when cash is active and over-tendered */}
      {changeDue > 0 && (
        <View style={styles.changeBadge}>
          <Text style={styles.changeLabel}>Change Due</Text>
          <Text style={styles.changeValue}>{formatCurrency(changeDue, currency)}</Text>
        </View>
      )}

      {/* Partial / credit toggle */}
      <View style={styles.partialRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.partialLabel}>Partial / Credit sale</Text>
          <Text style={styles.partialHint}>
            Record a sale with outstanding balance
          </Text>
        </View>
        <Switch
          value={isPartial}
          onValueChange={onTogglePartial}
          trackColor={{ true: '#10B981', false: '#D1D5DB' }}
          thumbColor="#FFFFFF"
          accessibilityLabel="Partial payment toggle"
        />
      </View>

      {isPartial && balance > 0 && (
        <View style={styles.amountOwedBadge}>
          <Text style={styles.amountOwedText}>
            Amount Owed: {formatCurrency(balance, currency)}
          </Text>
        </View>
      )}
    </View>
  );
}

// ── Confirm Button ────────────────────────────────────────────────────────────

function ConfirmButton({
  canConfirm,
  isSubmitting,
  onPress,
}: {
  canConfirm: boolean;
  isSubmitting: boolean;
  onPress: () => void;
}) {
  return (
    <View style={styles.confirmWrap}>
      <TouchableOpacity
        onPress={onPress}
        disabled={!canConfirm || isSubmitting}
        style={[styles.confirmBtn, (!canConfirm || isSubmitting) && styles.confirmBtnDisabled]}
        accessibilityRole="button"
        accessibilityLabel="Confirm sale"
        accessibilityState={{ disabled: !canConfirm || isSubmitting }}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.confirmBtnText}>
            {canConfirm ? 'Confirm Sale' : 'Enter Payment to Continue'}
          </Text>
        )}
      </TouchableOpacity>

      {!canConfirm && (
        <Text style={styles.confirmHint}>
          Total tendered must equal or exceed the total payable
        </Text>
      )}
    </View>
  );
}

// ── Error Banner ──────────────────────────────────────────────────────────────

function ErrorBanner({ message }: { message: string }) {
  return (
    <View style={styles.errorBanner}>
      <Text style={styles.errorBannerText}>⚠  {message}</Text>
    </View>
  );
}

// ── Generic summary row ───────────────────────────────────────────────────────

function SummaryRow({
  label,
  value,
  valueStyle,
}: {
  label: string;
  value: string;
  valueStyle?: object;
}) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, valueStyle]}>{value}</Text>
    </View>
  );
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  singleColumn: {
    padding: 16,
    gap: 12,
    paddingBottom: 40,
  },
  columnContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 40,
  },
  card: {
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
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  itemCountLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    gap: 8,
  },
  lineName: { flex: 1, fontSize: 13, color: '#374151' },
  lineQty:  { fontSize: 12, color: '#6B7280', minWidth: 36, textAlign: 'right' },
  lineTotal: { fontSize: 13, fontWeight: '600', color: '#1F2937', minWidth: 72, textAlign: 'right' },
  divider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 4 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  totalLabel: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  totalValue: { fontSize: 22, fontWeight: '800', color: '#10B981' },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  summaryLabel: { fontSize: 14, color: '#6B7280' },
  summaryValue: { fontSize: 14, fontWeight: '500', color: '#1F2937' },
  // Method grid
  methodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 4,
  },
  methodBtn: {
    flexBasis: '48%',
    flexGrow: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 48,
  },
  methodBtnActive: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  methodIcon: { fontSize: 18 },
  methodLabel: { flex: 1, fontSize: 13, fontWeight: '500', color: '#6B7280' },
  methodLabelActive: { color: '#065F46', fontWeight: '600' },
  methodCheck: { fontSize: 14, color: '#10B981', fontWeight: '700' },
  // Amount inputs
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  amountLabel: { width: 100, fontSize: 14, color: '#374151', fontWeight: '500' },
  amountInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    height: 44,
    gap: 4,
  },
  currencyPrefix: { fontSize: 14, color: '#6B7280' },
  amountInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    height: 44,
  },
  currencySuffix: { fontSize: 12, color: '#9CA3AF' },
  // Paid badge
  paidBadge: {
    backgroundColor: '#D1FAE5',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  paidBadgeText: { color: '#065F46', fontWeight: '700', fontSize: 14 },
  // Change due
  changeBadge: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  changeLabel: { fontSize: 14, color: '#1D4ED8', fontWeight: '500' },
  changeValue: { fontSize: 16, color: '#1D4ED8', fontWeight: '700' },
  // Partial toggle
  partialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
    marginTop: 4,
  },
  partialLabel: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  partialHint: { fontSize: 11, color: '#9CA3AF', marginTop: 1 },
  amountOwedBadge: {
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  amountOwedText: { color: '#92400E', fontWeight: '600', fontSize: 13 },
  // Confirm button
  confirmWrap: { gap: 8, marginTop: 4 },
  confirmBtn: {
    height: 56,
    borderRadius: 12,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnDisabled: { backgroundColor: '#D1D5DB' },
  confirmBtnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  confirmHint: { textAlign: 'center', fontSize: 12, color: '#9CA3AF' },
  // Error banner
  errorBanner: {
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    padding: 12,
  },
  errorBannerText: { color: '#B91C1C', fontSize: 13 },
});

export default CheckoutScreen;
