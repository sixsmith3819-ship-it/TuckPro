/**
 * PriceDisplay
 *
 * Renders a monetary amount stored in integer minor units (cents).
 * Always converts via /100 before display.
 */

import React from 'react';
import { Text } from 'react-native';

export interface PriceDisplayProps {
  /** Amount in minor units (cents). e.g. 1250 → $12.50 */
  amount: number;
  currency: 'USD' | 'ZWG';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const SIZE_STYLES: Record<NonNullable<PriceDisplayProps['size']>, object> = {
  sm: { fontSize: 12 },
  md: { fontSize: 14 },
  lg: { fontSize: 18, fontWeight: '700' as const },
};

export function PriceDisplay({
  amount,
  currency,
  size = 'md',
  showLabel = true,
}: PriceDisplayProps) {
  const major = (amount / 100).toFixed(2);
  const label = showLabel ? ` ${currency}` : '';
  const display = `$${major}${label}`;

  return (
    <Text style={[{ color: '#1F2937', fontWeight: '600' }, SIZE_STYLES[size]]}>
      {display}
    </Text>
  );
}

export default PriceDisplay;
