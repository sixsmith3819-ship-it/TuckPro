/**
 * SaleProductCard
 *
 * Phase 5 Part 1 — Sales Interface
 *
 * A compact, tappable product card for the sales catalogue grid.
 * Displays name, selling price, available stock, and a small
 * "in-cart" quantity badge.
 *
 * Visual states:
 *   - Available (not in cart) — white card, full opacity
 *   - Available (in cart)     — white card, green left border, quantity badge
 *   - Out of stock            — greyed card, 40 % opacity, not pressable
 */

import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { PriceDisplay } from '@/components/inventory/PriceDisplay';
import type { Product } from '@/database/types';

export interface SaleProductCardProps {
  product: Product;
  currency: 'USD' | 'ZWG';
  /** How many units of this product are already in the cart (0 = none) */
  quantityInCart: number;
  onPress: () => void;
  /**
   * Number of columns in the current grid.
   * Drives the card width via flex so the grid fills the panel.
   */
  columnCount: number;
}

export function SaleProductCard({
  product,
  currency,
  quantityInCart,
  onPress,
  columnCount,
}: SaleProductCardProps) {
  const outOfStock = product.quantity <= 0;
  const inCart = quantityInCart > 0;

  // Each card takes (1/columnCount) of the row width with a small gap
  const flexBasis = `${Math.floor(100 / columnCount) - 1}%` as `${number}%`;

  return (
    <TouchableOpacity
      onPress={outOfStock ? undefined : onPress}
      activeOpacity={outOfStock ? 1 : 0.8}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${product.product_name}, ${outOfStock ? 'out of stock' : 'in stock'}`}
      accessibilityState={{ disabled: outOfStock }}
      style={{
        flexBasis,
        minHeight: 100,
        margin: '0.5%',
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        padding: 10,
        opacity: outOfStock ? 0.4 : 1,
        // Green left border when item is in the cart
        borderLeftWidth: inCart ? 3 : 0,
        borderLeftColor: '#10B981',
        // subtle shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.07,
        shadowRadius: 2,
        elevation: 2,
        overflow: 'hidden',
      }}
    >
      {/* In-cart quantity badge */}
      {inCart && (
        <View
          style={{
            position: 'absolute',
            top: 6,
            right: 6,
            backgroundColor: '#10B981',
            borderRadius: 10,
            minWidth: 20,
            height: 20,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 4,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>
            {quantityInCart}
          </Text>
        </View>
      )}

      {/* Product name */}
      <Text
        numberOfLines={2}
        style={{
          fontSize: 13,
          fontWeight: '600',
          color: '#1F2937',
          marginBottom: 4,
          lineHeight: 17,
          paddingRight: inCart ? 22 : 0, // avoid overlap with badge
        }}
      >
        {product.product_name}
      </Text>

      {/* Selling price */}
      <PriceDisplay
        amount={product.selling_price}
        currency={currency}
        size="sm"
        showLabel={false}
      />

      {/* Stock count */}
      <Text
        style={{
          marginTop: 4,
          fontSize: 11,
          color: outOfStock ? '#EF4444' : '#6B7280',
        }}
      >
        {outOfStock
          ? 'Out of stock'
          : `${product.quantity} ${product.unit_of_measure}`}
      </Text>
    </TouchableOpacity>
  );
}

export default SaleProductCard;
