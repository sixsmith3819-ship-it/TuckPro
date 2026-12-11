/**
 * StockBadge
 *
 * Pill badge that shows a product's stock status derived from its
 * current quantity vs. minimum level.
 */

import React from 'react';
import { View, Text } from 'react-native';

export interface StockBadgeProps {
  quantity: number;
  minimumLevel: number;
}

type BadgeConfig = {
  label: string;
  bg: string;
  text: string;
};

function getBadgeConfig(quantity: number, minimumLevel: number): BadgeConfig {
  if (quantity === 0) {
    return { label: 'Out of Stock', bg: '#FEE2E2', text: '#B91C1C' };
  }
  if (quantity < minimumLevel) {
    return { label: 'Low Stock', bg: '#FEF3C7', text: '#92400E' };
  }
  return { label: 'In Stock', bg: '#D1FAE5', text: '#065F46' };
}

export function StockBadge({ quantity, minimumLevel }: StockBadgeProps) {
  const { label, bg, text } = getBadgeConfig(quantity, minimumLevel);

  return (
    <View
      style={{
        backgroundColor: bg,
        borderRadius: 9999,
        paddingHorizontal: 8,
        paddingVertical: 2,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ color: text, fontSize: 11, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

export default StockBadge;
