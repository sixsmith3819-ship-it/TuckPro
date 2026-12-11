/**
 * Sales Type Definitions
 *
 * Phase 5 Part 1 — Sales Interface
 *
 * Cart state, discount inputs, computed totals, and the form-data
 * shape handed off to Part 2 (payment + DB commit).
 */

import type { Product } from '@/database/types';

// ============================================================================
// CART ITEM
// ============================================================================

/**
 * One line in the active cart.
 * All monetary values are integer minor units (cents).
 */
export interface CartItem {
  /** Full product snapshot copied at the moment the item was added */
  product: Product;
  /** Positive number; for measured goods (kg, L) may be decimal */
  quantity: number;
  /** Copied from product.selling_price at time of add — minor units */
  unitPrice: number;
  /** Flat discount for this line only — minor units, >= 0 */
  itemDiscount: number;
  /**
   * Computed: MAX(0, ROUND(unitPrice × quantity) − itemDiscount)
   * Always kept in sync by cartStore.
   */
  lineTotal: number;
}

// ============================================================================
// DISCOUNT INPUT
// ============================================================================

/**
 * Discriminated union for how a discount was entered.
 *
 * - `flat`:       user typed "1.50"  → stored as amountMajor = 1.50
 * - `percentage`: user typed "10%"  → stored as percent = 10
 *
 * The cartStore converts these to minor units on application.
 */
export type DiscountInput =
  | { type: 'flat'; amountMajor: number }
  | { type: 'percentage'; percent: number };

// ============================================================================
// CART TOTALS
// ============================================================================

/**
 * Computed summary of the current cart.
 * Re-derived synchronously on every cart mutation.
 * All monetary values are integer minor units.
 */
export interface CartTotals {
  /** Sum of all lineTotals */
  subtotal: number;
  /** Sale-level discount applied to subtotal — minor units */
  saleDiscount: number;
  /** MAX(0, subtotal − saleDiscount) */
  totalPayable: number;
  /** Number of distinct product lines in the cart */
  itemCount: number;
  /** Total quantity units across all lines */
  unitCount: number;
}

// ============================================================================
// SALE FORM DATA  (handed to Part 2)
// ============================================================================

/**
 * Everything Part 2 needs to commit the sale to the database,
 * deduct stock, and generate a receipt.
 */
export interface SaleFormData {
  items: CartItem[];
  currency: 'USD' | 'ZWG';
  totals: CartTotals;
  saleDiscountInput: DiscountInput | null;
}
