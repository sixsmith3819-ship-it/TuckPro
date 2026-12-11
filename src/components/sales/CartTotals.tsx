/**
 * CartTotals
 *
 * Phase 5 Part 1 — Sales Interface
 *
 * Displays:
 *   - Currency selector (USD / ZWG)
 *   - Subtotal
 *   - Sale-level discount input
 *   - Total payable (large, prominent)
 *   - "Proceed to Payment" button
 *
 * All monetary values in minor units; display converts via formatCurrency.
 */

import React, { useState } from 'react';
import {
  Alert,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { formatCurrency } from '@/utils/currency';
import type { CartTotals as CartTotalsType, DiscountInput } from '@/types/sales';

export interface CartTotalsProps {
  totals: CartTotalsType;
  currency: 'USD' | 'ZWG';
  hasItems: boolean;
  saleDiscountInput: DiscountInput | null;
  onSaleDiscountChange: (input: DiscountInput | null) => void;
  /** Caller must handle the confirmation alert before calling this */
  onCurrencyChange: (currency: 'USD' | 'ZWG') => void;
  onProceed: () => void;
}

/** Parse a user-typed discount string → DiscountInput | null */
function parseDiscountInput(raw: string): DiscountInput | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.endsWith('%')) {
    const pct = parseFloat(trimmed.slice(0, -1));
    if (isNaN(pct) || pct < 0) return null;
    return { type: 'percentage', percent: Math.min(100, pct) };
  }
  const flat = parseFloat(trimmed);
  if (isNaN(flat) || flat < 0) return null;
  return { type: 'flat', amountMajor: flat };
}

/** Display a DiscountInput as a string for the text input */
function discountInputToString(input: DiscountInput | null): string {
  if (!input) return '';
  if (input.type === 'percentage') return `${input.percent}%`;
  return String(input.amountMajor);
}

export function CartTotals({
  totals,
  currency,
  hasItems,
  saleDiscountInput,
  onSaleDiscountChange,
  onCurrencyChange,
  onProceed,
}: CartTotalsProps) {
  const [discountText, setDiscountText] = useState(discountInputToString(saleDiscountInput));

  const canProceed = hasItems && totals.totalPayable > 0;

  // ── Currency change with cart-clear confirmation ───────────────
  const handleCurrencyPress = (newCurrency: 'USD' | 'ZWG') => {
    if (newCurrency === currency) return;
    if (hasItems) {
      Alert.alert(
        'Change Currency',
        'Changing currency will clear the current cart. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Change',
            style: 'destructive',
            onPress: () => {
              setDiscountText('');
              onCurrencyChange(newCurrency);
            },
          },
        ]
      );
    } else {
      onCurrencyChange(newCurrency);
    }
  };

  // ── Discount commit ────────────────────────────────────────────
  const commitDiscount = () => {
    const parsed = parseDiscountInput(discountText);
    onSaleDiscountChange(parsed);
    if (!parsed) setDiscountText('');
  };

  return (
    <View
      style={{
        backgroundColor: '#F9FAFB',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        padding: 14,
        gap: 10,
      }}
    >
      {/* ── Currency selector ── */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 13, color: '#6B7280', marginRight: 4 }}>Currency:</Text>
        {(['USD', 'ZWG'] as const).map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => handleCurrencyPress(c)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 6,
              borderRadius: 6,
              backgroundColor: currency === c ? '#10B981' : '#FFFFFF',
              borderWidth: 1,
              borderColor: currency === c ? '#10B981' : '#D1D5DB',
            }}
            accessibilityRole="radio"
            accessibilityState={{ selected: currency === c }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: currency === c ? '#FFFFFF' : '#374151',
              }}
            >
              {c}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Subtotal row ── */}
      <TotalsRow
        label="Subtotal"
        value={formatCurrency(totals.subtotal, currency)}
        labelStyle={{ color: '#6B7280', fontSize: 14 }}
        valueStyle={{ color: '#374151', fontSize: 14 }}
      />

      {/* ── Sale discount row ── */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ flex: 1, fontSize: 14, color: '#6B7280' }}>Discount</Text>
        <TextInput
          value={discountText}
          onChangeText={setDiscountText}
          onBlur={commitDiscount}
          onSubmitEditing={commitDiscount}
          placeholder="e.g. 2.00 or 5%"
          keyboardType="default"
          style={{
            width: 110,
            height: 34,
            paddingHorizontal: 10,
            borderWidth: 1,
            borderColor: '#D1D5DB',
            borderRadius: 6,
            fontSize: 13,
            color: '#1F2937',
            backgroundColor: '#FFFFFF',
            textAlign: 'right',
          }}
          accessibilityLabel="Sale discount"
        />
        {totals.saleDiscount > 0 && (
          <Text style={{ fontSize: 14, color: '#EF4444', minWidth: 80, textAlign: 'right' }}>
            −{formatCurrency(totals.saleDiscount, currency)}
          </Text>
        )}
      </View>

      {/* ── Divider ── */}
      <View style={{ height: 1, backgroundColor: '#E5E7EB' }} />

      {/* ── Total payable ── */}
      <TotalsRow
        label="Total Payable"
        value={formatCurrency(totals.totalPayable, currency)}
        labelStyle={{ color: '#1F2937', fontSize: 16, fontWeight: '700' }}
        valueStyle={{ color: '#10B981', fontSize: 20, fontWeight: '800' }}
      />

      {/* ── Proceed button ── */}
      <TouchableOpacity
        onPress={onProceed}
        disabled={!canProceed}
        style={{
          marginTop: 4,
          height: 50,
          borderRadius: 10,
          backgroundColor: canProceed ? '#10B981' : '#D1D5DB',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        accessibilityRole="button"
        accessibilityLabel="Proceed to payment"
        accessibilityState={{ disabled: !canProceed }}
      >
        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>
          Proceed to Payment
        </Text>
      </TouchableOpacity>

      {/* Empty-cart hint */}
      {!hasItems && (
        <Text style={{ textAlign: 'center', fontSize: 12, color: '#9CA3AF', marginTop: -4 }}>
          Add items to enable payment
        </Text>
      )}
    </View>
  );
}

// ── Internal helper ───────────────────────────────────────────────────────────

interface TotalsRowProps {
  label: string;
  value: string;
  labelStyle?: object;
  valueStyle?: object;
}

function TotalsRow({ label, value, labelStyle, valueStyle }: TotalsRowProps) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text style={[{ fontSize: 14, color: '#374151' }, labelStyle]}>{label}</Text>
      <Text style={[{ fontSize: 14, fontWeight: '600', color: '#1F2937' }, valueStyle]}>
        {value}
      </Text>
    </View>
  );
}

export default CartTotals;
