/**
 * CartPanel
 *
 * Phase 5 Part 1 — Sales Interface
 *
 * Right / bottom panel of the sales screen.
 * Renders:
 *   - Pill/handle toggle row (phone layout only)
 *   - "Clear" button when cart is non-empty
 *   - Scrollable list of CartItemRows
 *   - Empty-state message
 *   - CartTotals (subtotal, discount, total, proceed button)
 */

import React from 'react';
import {
  Alert,
  FlatList,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useCartStore } from '@/stores/cartStore';
import { CartItemRow } from '@/components/sales/CartItemRow';
import { CartTotals } from '@/components/sales/CartTotals';
import { formatCurrency } from '@/utils/currency';
import type { CartItem } from '@/types/sales';

export interface CartPanelProps {
  /** true when screen width < 768 — shows pill toggle and compact styling */
  isPhone: boolean;
  style?: ViewStyle;
}

export function CartPanel({ isPhone, style }: CartPanelProps) {
  const navigation = useNavigation<any>();

  const {
    items,
    currency,
    saleDiscountInput,
    totals,
    isCartExpanded,
    toggleCartExpanded,
    addItem,
    removeItem,
    setQuantity,
    incrementQuantity,
    decrementQuantity,
    setItemDiscount,
    clearItemDiscount,
    setSaleDiscount,
    setCurrency,
    clearCart,
  } = useCartStore();

  const hasItems = items.length > 0;

  // ── Clear cart confirmation ────────────────────────────────────
  const handleClearCart = () => {
    Alert.alert(
      'Clear Cart',
      'Remove all items from the cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearCart },
      ]
    );
  };

  // ── Proceed to payment ─────────────────────────────────────────
  const handleProceed = () => {
    navigation.navigate('sales/payment-placeholder');
  };

  // ── Render a cart item row ─────────────────────────────────────
  const renderCartItem = ({ item }: { item: CartItem }) => (
    <CartItemRow
      item={item}
      currency={currency}
      onIncrement={() => incrementQuantity(item.product.id)}
      onDecrement={() => decrementQuantity(item.product.id)}
      onSetQuantity={(qty) => setQuantity(item.product.id, qty)}
      onSetDiscount={(input) => setItemDiscount(item.product.id, input)}
      onClearDiscount={() => clearItemDiscount(item.product.id)}
      onRemove={() => removeItem(item.product.id)}
    />
  );

  return (
    <View
      style={[
        {
          backgroundColor: '#F9FAFB',
          borderLeftWidth: isPhone ? 0 : 1,
          borderLeftColor: '#E5E7EB',
          borderTopWidth: isPhone ? 1 : 0,
          borderTopColor: '#E5E7EB',
          flex: 1,
        },
        style,
      ]}
    >
      {/* ── Phone pill / toggle handle ── */}
      {isPhone && (
        <TouchableOpacity
          onPress={toggleCartExpanded}
          activeOpacity={0.8}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
            paddingVertical: 10,
            backgroundColor: '#FFFFFF',
            borderBottomWidth: 1,
            borderBottomColor: '#E5E7EB',
          }}
          accessibilityLabel={isCartExpanded ? 'Collapse cart' : 'Expand cart'}
          accessibilityRole="button"
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 14, color: '#6B7280' }}>
              {isCartExpanded ? '▼' : '▲'}
            </Text>
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#1F2937' }}>
              Cart
              {hasItems ? ` (${totals.itemCount} item${totals.itemCount !== 1 ? 's' : ''})` : ''}
            </Text>
          </View>
          <Text style={{ fontSize: 15, fontWeight: '700', color: '#10B981' }}>
            {formatCurrency(totals.totalPayable, currency)}
          </Text>
        </TouchableOpacity>
      )}

      {/* ── Cart header row (title + clear) — tablet always, phone when expanded ── */}
      {(!isPhone || isCartExpanded) && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 14,
            paddingVertical: 10,
          }}
        >
          <Text style={{ fontSize: 15, fontWeight: '700', color: '#1F2937' }}>
            {isPhone ? '' : 'Cart'}
            {!isPhone && hasItems ? ` (${totals.itemCount})` : ''}
          </Text>

          {hasItems && (
            <TouchableOpacity onPress={handleClearCart}>
              <Text style={{ fontSize: 13, color: '#EF4444', fontWeight: '600' }}>
                Clear
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* ── Cart item list — always visible on tablet, only when expanded on phone ── */}
      {(!isPhone || isCartExpanded) && (
        <FlatList
          data={items}
          keyExtractor={(item) => item.product.id}
          renderItem={renderCartItem}
          contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 8, flexGrow: 1 }}
          ListEmptyComponent={
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 32,
              }}
            >
              <Text style={{ fontSize: 14, color: '#9CA3AF', textAlign: 'center' }}>
                No items yet{'\n'}tap a product to add it
              </Text>
            </View>
          }
          style={{ flex: 1 }}
          removeClippedSubviews
        />
      )}

      {/* ── Totals — always visible on tablet, only when expanded on phone ── */}
      {(!isPhone || isCartExpanded) && (
        <CartTotals
          totals={totals}
          currency={currency}
          hasItems={hasItems}
          saleDiscountInput={saleDiscountInput}
          onSaleDiscountChange={setSaleDiscount}
          onCurrencyChange={setCurrency}
          onProceed={handleProceed}
        />
      )}
    </View>
  );
}

export default CartPanel;
