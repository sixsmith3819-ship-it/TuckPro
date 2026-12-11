/**
 * Cart Store
 *
 * Phase 5 Part 1 — Sales Interface
 *
 * Owns all in-memory cart state for the active sale.
 * No database writes happen here — that is Phase 5 Part 2.
 *
 * Design rules:
 *   - All monetary values stored as integer minor units (cents).
 *   - Totals are recomputed synchronously after every mutation.
 *   - `Math.round` used for unitPrice × quantity to handle decimal quantities.
 *   - Every monetary result is clamped to >= 0.
 */

import { create } from 'zustand';
import type { Product } from '@/database/types';
import type { CartItem, CartTotals, DiscountInput, SaleFormData } from '@/types/sales';

// ============================================================================
// PURE HELPERS  (not exported — only used by the store)
// ============================================================================

/**
 * Recompute the line total for a single cart item.
 *
 * @param unitPrice    — minor units
 * @param quantity     — positive number (may be decimal for measured items)
 * @param itemDiscount — minor units, >= 0
 */
function computeLineTotal(
  unitPrice: number,
  quantity: number,
  itemDiscount: number
): number {
  return Math.max(0, Math.round(unitPrice * quantity) - itemDiscount);
}

/**
 * Recompute the full CartTotals from the current items and sale discount.
 */
function computeTotals(
  items: CartItem[],
  saleDiscountInput: DiscountInput | null
): CartTotals {
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);

  let saleDiscount = 0;
  if (saleDiscountInput) {
    if (saleDiscountInput.type === 'flat') {
      saleDiscount = Math.min(subtotal, Math.round(saleDiscountInput.amountMajor * 100));
    } else {
      saleDiscount = Math.min(
        subtotal,
        Math.round(subtotal * (saleDiscountInput.percent / 100))
      );
    }
  }

  const totalPayable = Math.max(0, subtotal - saleDiscount);
  const itemCount = items.length;
  const unitCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return { subtotal, saleDiscount, totalPayable, itemCount, unitCount };
}

/** Convert a DiscountInput to minor units given a base amount in minor units. */
function discountToMinorUnits(input: DiscountInput, baseMinorUnits: number): number {
  if (input.type === 'flat') {
    return Math.round(input.amountMajor * 100);
  }
  return Math.round(baseMinorUnits * (input.percent / 100));
}

// ============================================================================
// STATE INTERFACE
// ============================================================================

export interface CartStoreState {
  // Core cart data
  items: CartItem[];
  currency: 'USD' | 'ZWG';
  saleDiscountInput: DiscountInput | null;

  // Computed — always up-to-date after every mutation
  totals: CartTotals;

  // UI state: phone-only cart panel expand/collapse
  isCartExpanded: boolean;

  // ── Item actions ──────────────────────────────────────────────
  /**
   * Add a product to the cart.
   * If already present, increments quantity by 1 (capped at stock).
   * If product.quantity === 0 this is a no-op.
   */
  addItem: (product: Product) => void;

  /** Remove an item entirely regardless of quantity. */
  removeItem: (productId: string) => void;

  /**
   * Set the quantity for an item directly.
   * qty <= 0 removes the item; qty > product.quantity is clamped to stock.
   */
  setQuantity: (productId: string, quantity: number) => void;

  /** Increment quantity by 1, capped at product.quantity. */
  incrementQuantity: (productId: string) => void;

  /** Decrement quantity by 1; removes item when it reaches 0. */
  decrementQuantity: (productId: string) => void;

  /**
   * Set a per-item discount (flat or percentage).
   * Clamped so that the line total never goes below 0.
   */
  setItemDiscount: (productId: string, input: DiscountInput) => void;

  /** Clear a per-item discount back to zero. */
  clearItemDiscount: (productId: string) => void;

  // ── Sale-level actions ────────────────────────────────────────
  /** Set or clear the sale-level discount applied to the subtotal. */
  setSaleDiscount: (input: DiscountInput | null) => void;

  /**
   * Change the sale currency.
   * IMPORTANT: Caller must confirm with the user before calling this
   * when the cart is non-empty, because it clears all items.
   */
  setCurrency: (currency: 'USD' | 'ZWG') => void;

  /** Clear all items, discounts, and reset totals. */
  clearCart: () => void;

  // ── UI actions ────────────────────────────────────────────────
  /** Toggle the cart panel between expanded and collapsed (phone layout). */
  toggleCartExpanded: () => void;

  // ── Selector for Part 2 ───────────────────────────────────────
  /** Return a snapshot of the cart suitable for passing to the payment screen. */
  getSaleFormData: () => SaleFormData;
}

// ============================================================================
// INITIAL STATE
// ============================================================================

const EMPTY_TOTALS: CartTotals = {
  subtotal: 0,
  saleDiscount: 0,
  totalPayable: 0,
  itemCount: 0,
  unitCount: 0,
};

// ============================================================================
// STORE
// ============================================================================

export const useCartStore = create<CartStoreState>((set, get) => ({
  items: [],
  currency: 'USD',
  saleDiscountInput: null,
  totals: EMPTY_TOTALS,
  isCartExpanded: false,

  // ── addItem ──────────────────────────────────────────────────
  addItem: (product) => {
    // Guard: cannot add out-of-stock product
    if (product.quantity <= 0) return;

    set((state) => {
      const existing = state.items.find((i) => i.product.id === product.id);

      let newItems: CartItem[];

      if (existing) {
        // Increment, capped at current available stock
        const newQty = Math.min(existing.quantity + 1, product.quantity);
        newItems = state.items.map((i) =>
          i.product.id === product.id
            ? {
                ...i,
                quantity: newQty,
                lineTotal: computeLineTotal(i.unitPrice, newQty, i.itemDiscount),
              }
            : i
        );
      } else {
        const newItem: CartItem = {
          product,
          quantity: 1,
          unitPrice: product.selling_price, // already in minor units
          itemDiscount: 0,
          lineTotal: product.selling_price, // 1 × selling_price − 0
        };
        newItems = [...state.items, newItem];
      }

      return {
        items: newItems,
        totals: computeTotals(newItems, state.saleDiscountInput),
      };
    });
  },

  // ── removeItem ───────────────────────────────────────────────
  removeItem: (productId) => {
    set((state) => {
      const newItems = state.items.filter((i) => i.product.id !== productId);
      return {
        items: newItems,
        totals: computeTotals(newItems, state.saleDiscountInput),
      };
    });
  },

  // ── setQuantity ──────────────────────────────────────────────
  setQuantity: (productId, quantity) => {
    set((state) => {
      if (quantity <= 0) {
        // Remove item entirely
        const newItems = state.items.filter((i) => i.product.id !== productId);
        return {
          items: newItems,
          totals: computeTotals(newItems, state.saleDiscountInput),
        };
      }

      const newItems = state.items.map((i) => {
        if (i.product.id !== productId) return i;
        // Cap at available stock
        const capped = Math.min(quantity, i.product.quantity);
        return {
          ...i,
          quantity: capped,
          lineTotal: computeLineTotal(i.unitPrice, capped, i.itemDiscount),
        };
      });

      return {
        items: newItems,
        totals: computeTotals(newItems, state.saleDiscountInput),
      };
    });
  },

  // ── incrementQuantity ────────────────────────────────────────
  incrementQuantity: (productId) => {
    const { items, saleDiscountInput } = get();
    const item = items.find((i) => i.product.id === productId);
    if (!item) return;

    // Already at max stock — nothing to do
    if (item.quantity >= item.product.quantity) return;

    const newQty = item.quantity + 1;
    const newItems = items.map((i) =>
      i.product.id === productId
        ? { ...i, quantity: newQty, lineTotal: computeLineTotal(i.unitPrice, newQty, i.itemDiscount) }
        : i
    );

    set({ items: newItems, totals: computeTotals(newItems, saleDiscountInput) });
  },

  // ── decrementQuantity ────────────────────────────────────────
  decrementQuantity: (productId) => {
    const { items, saleDiscountInput } = get();
    const item = items.find((i) => i.product.id === productId);
    if (!item) return;

    if (item.quantity <= 1) {
      // Remove from cart
      const newItems = items.filter((i) => i.product.id !== productId);
      set({ items: newItems, totals: computeTotals(newItems, saleDiscountInput) });
      return;
    }

    const newQty = item.quantity - 1;
    const newItems = items.map((i) =>
      i.product.id === productId
        ? { ...i, quantity: newQty, lineTotal: computeLineTotal(i.unitPrice, newQty, i.itemDiscount) }
        : i
    );

    set({ items: newItems, totals: computeTotals(newItems, saleDiscountInput) });
  },

  // ── setItemDiscount ──────────────────────────────────────────
  setItemDiscount: (productId, input) => {
    set((state) => {
      const newItems = state.items.map((i) => {
        if (i.product.id !== productId) return i;

        const grossLineMinor = Math.round(i.unitPrice * i.quantity);
        const rawDiscount = discountToMinorUnits(input, grossLineMinor);
        // Clamp: discount cannot exceed gross line amount
        const itemDiscount = Math.min(rawDiscount, grossLineMinor);

        return {
          ...i,
          itemDiscount,
          lineTotal: computeLineTotal(i.unitPrice, i.quantity, itemDiscount),
        };
      });

      return {
        items: newItems,
        totals: computeTotals(newItems, state.saleDiscountInput),
      };
    });
  },

  // ── clearItemDiscount ────────────────────────────────────────
  clearItemDiscount: (productId) => {
    set((state) => {
      const newItems = state.items.map((i) => {
        if (i.product.id !== productId) return i;
        return {
          ...i,
          itemDiscount: 0,
          lineTotal: computeLineTotal(i.unitPrice, i.quantity, 0),
        };
      });

      return {
        items: newItems,
        totals: computeTotals(newItems, state.saleDiscountInput),
      };
    });
  },

  // ── setSaleDiscount ──────────────────────────────────────────
  setSaleDiscount: (input) => {
    set((state) => ({
      saleDiscountInput: input,
      totals: computeTotals(state.items, input),
    }));
  },

  // ── setCurrency ──────────────────────────────────────────────
  setCurrency: (currency) => {
    // Always clear items — caller is responsible for user confirmation
    set({
      currency,
      items: [],
      saleDiscountInput: null,
      totals: EMPTY_TOTALS,
    });
  },

  // ── clearCart ────────────────────────────────────────────────
  clearCart: () => {
    set({ items: [], saleDiscountInput: null, totals: EMPTY_TOTALS });
  },

  // ── toggleCartExpanded ───────────────────────────────────────
  toggleCartExpanded: () => {
    set((state) => ({ isCartExpanded: !state.isCartExpanded }));
  },

  // ── getSaleFormData ──────────────────────────────────────────
  getSaleFormData: (): SaleFormData => {
    const { items, currency, totals, saleDiscountInput } = get();
    return { items, currency, totals, saleDiscountInput };
  },
}));

export default useCartStore;
