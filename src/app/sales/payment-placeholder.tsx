/**
 * /sales/payment-placeholder
 *
 * Part 1 placeholder — immediately redirects to the real checkout screen.
 * Kept so any existing deep-links or navigation calls still work.
 */

import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';

export default function PaymentPlaceholder() {
  const navigation = useNavigation<any>();
  useEffect(() => {
    navigation.replace('sales/checkout');
  }, []);
  return null;
}
