/**
 * CartItemRow
 *
 * Phase 5 Part 1 — Sales Interface
 *
 * Renders one line item in the shopping cart with:
 *   - Product name + unit price
 *   - Quantity controls (−, editable number, +)
 *   - Optional item-level discount input (flat amount or %)
 *   - Computed line total
 *   - Remove (×) button
 *
 * All monetary values in minor units; display converts via /100.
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
import type { CartItem, DiscountInput } from '@/types/sales';

export interface CartItemRowProps {
  item: CartItem;
  currency: 'USD' | 'ZWG';
  onIncrement: () => void;
  onDecrement: () => void;
  onSetQuantity: (qty: number) => void;
  onSetDiscount: (input: DiscountInput) => void;
  onClearDiscount: () => void;
  onRemove: () => void;
}

/** Parse a user-typed discount string into a DiscountInput or null. */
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

/** Display a DiscountInput as a user-readable string for the input field. */
function discountInputToString(input: DiscountInput | null): string {
  if (!input) return '';
  if (input.type === 'percentage') return `${input.percent}%`;
  return String(input.amountMajor);
}

export function CartItemRow({
  item,
  currency,
  onIncrement,
  onDecrement,
  onSetQuantity,
  onSetDiscount,
  onClearDiscount,
  onRemove,
}: CartItemRowProps) {
  const atMaxStock = item.quantity >= item.product.quantity;

  // Local string state for the quantity input
  const [qtyText, setQtyText] = useState(String(item.quantity));

  // Local string state for the discount input
  const currentDiscountStr = item.itemDiscount > 0
    ? (() => {
        // Show as a formatted flat amount (always, since we store in minor units)
        return String((item.itemDiscount / 100).toFixed(2));
      })()
    : '';
  const [discountText, setDiscountText] = useState(currentDiscountStr);

  // ── Quantity input handlers ────────────────────────────────────
  const handleQtyChange = (text: string) => {
    // Allow intermediate states like "" or "1."
    setQtyText(text);
  };

  const commitQty = () => {
    const n = parseFloat(qtyText);
    if (!isNaN(n) && n > 0) {
      onSetQuantity(n);
      setQtyText(String(Math.min(n, item.product.quantity)));
    } else {
      // Invalid or 0 — confirm removal
      Alert.alert(
        'Remove Item',
        `Remove "${item.product.product_name}" from cart?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => setQtyText(String(item.quantity)),
          },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: () => onSetQuantity(0),
          },
        ]
      );
    }
  };

  // Keep local qty text in sync when quantity changes externally (e.g. +/− buttons)
  const displayQty = String(item.quantity);

  // ── Discount input handlers ────────────────────────────────────
  const commitDiscount = () => {
    const parsed = parseDiscountInput(discountText);
    if (parsed) {
      onSetDiscount(parsed);
    } else if (!discountText.trim()) {
      onClearDiscount();
    } else {
      // Invalid — reset display
      setDiscountText('');
      onClearDiscount();
    }
  };

  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        marginBottom: 8,
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
      }}
    >
      {/* ── Row 1: name + price + remove ── */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, marginRight: 8 }}>
          <Text numberOfLines={2} style={{ fontSize: 14, fontWeight: '600', color: '#1F2937' }}>
            {item.product.product_name}
          </Text>
          <Text style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>
            {formatCurrency(item.unitPrice, currency)} each
          </Text>
        </View>

        {/* Remove button */}
        <TouchableOpacity
          onPress={onRemove}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel={`Remove ${item.product.product_name} from cart`}
        >
          <Text style={{ fontSize: 18, color: '#9CA3AF', lineHeight: 22 }}>×</Text>
        </TouchableOpacity>
      </View>

      {/* ── Row 2: quantity controls + discount + line total ── */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginTop: 10,
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        {/* − button */}
        <QtyButton label="−" onPress={onDecrement} />

        {/* Quantity input */}
        <TextInput
          value={displayQty}
          onChangeText={handleQtyChange}
          onBlur={commitQty}
          onSubmitEditing={commitQty}
          keyboardType="numeric"
          selectTextOnFocus
          style={{
            width: 48,
            height: 36,
            textAlign: 'center',
            borderWidth: 1,
            borderColor: '#D1D5DB',
            borderRadius: 6,
            fontSize: 15,
            fontWeight: '600',
            color: '#1F2937',
          }}
          accessibilityLabel="Quantity"
        />

        {/* + button */}
        <QtyButton label="+" onPress={onIncrement} disabled={atMaxStock} />

        {/* Discount input */}
        <View style={{ flex: 1, minWidth: 80 }}>
          <TextInput
            value={discountText}
            onChangeText={setDiscountText}
            onBlur={commitDiscount}
            onSubmitEditing={commitDiscount}
            placeholder="Disc."
            keyboardType="default"
            style={{
              height: 36,
              paddingHorizontal: 8,
              borderWidth: 1,
              borderColor: '#D1D5DB',
              borderRadius: 6,
              fontSize: 13,
              color: '#1F2937',
            }}
            accessibilityLabel="Item discount"
          />
        </View>

        {/* Line total */}
        <Text style={{ fontSize: 14, fontWeight: '700', color: '#1F2937', minWidth: 72, textAlign: 'right' }}>
          {formatCurrency(item.lineTotal, currency)}
        </Text>
      </View>

      {/* ── Max stock hint ── */}
      {atMaxStock && (
        <Text style={{ fontSize: 11, color: '#F59E0B', marginTop: 4 }}>
          Max stock reached ({item.product.quantity} {item.product.unit_of_measure})
        </Text>
      )}

      {/* ── Discount applied hint ── */}
      {item.itemDiscount > 0 && (
        <Text style={{ fontSize: 11, color: '#10B981', marginTop: 2 }}>
          Discount: −{formatCurrency(item.itemDiscount, currency)}
        </Text>
      )}
    </View>
  );
}

// ── Internal helper ───────────────────────────────────────────────────────────

interface QtyButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

function QtyButton({ label, onPress, disabled = false }: QtyButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={{
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: disabled ? '#F3F4F6' : '#EFF6FF',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: disabled ? '#E5E7EB' : '#BFDBFE',
      }}
      accessibilityLabel={label === '+' ? 'Increase quantity' : 'Decrease quantity'}
      accessibilityState={{ disabled }}
    >
      <Text
        style={{
          fontSize: 20,
          lineHeight: 24,
          fontWeight: '600',
          color: disabled ? '#D1D5DB' : '#3B82F6',
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default CartItemRow;
