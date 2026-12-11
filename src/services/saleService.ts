/**
 * Sale Service
 *
 * Phase 5 Part 2 — Checkout
 *
 * Owns the atomic sale-commit transaction:
 *   1. INSERT sales row
 *   2. INSERT sale_items rows (one per cart line)
 *   3. UPDATE products.quantity (deduct sold units)
 *   4. INSERT stock_movements rows (type 'sale', negative quantity_changed)
 *
 * All four steps run inside a single db.transaction().
 * If any step throws the entire transaction is rolled back.
 * Cart is cleared by the caller ONLY after a successful commit.
 *
 * Also exports:
 *   - generateTransactionNumber()   TXN-YYYYMMDD-XXXXXXXX
 *   - validateStockBeforeCommit()   re-reads DB quantities before the TX starts
 */

import { eq } from 'drizzle-orm';
import { v4 as uuid } from 'uuid';
import { getDatabase } from '../database';
import { products, sale_items, sales, stock_movements } from '../database/schema';
import { createInventoryAuditLog } from './auditService';
import * as invQ from '../database/queries/inventory.queries';
import type {
  CheckoutFormData,
  InsufficientStockItem,
  PaymentLeg,
  SaleCommitResult,
} from '../types/sales';
import { InsufficientStockError } from '../types/sales';

// ============================================================================
// TRANSACTION NUMBER
// ============================================================================

/**
 * Generate a human-readable, unique-per-business transaction number.
 * Format: TXN-YYYYMMDD-XXXXXXXX  (8 upper-case hex chars from a UUID)
 *
 * Example: TXN-20241210-A3F7B2C1
 *
 * The (business_id, transaction_number) unique index in the DB provides
 * collision safety at the database level.
 */
export function generateTransactionNumber(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, ''); // "20241210"
  const suffix = uuid().replace(/-/g, '').substring(0, 8).toUpperCase(); // "A3F7B2C1"
  return `TXN-${date}-${suffix}`;
}

// ============================================================================
// PRE-VALIDATION
// ============================================================================

/**
 * Re-reads every cart item's current DB quantity and throws
 * InsufficientStockError if any item cannot be fulfilled.
 *
 * Run this BEFORE starting the transaction so the transaction is never
 * opened when we know it will fail.
 *
 * @throws InsufficientStockError when any item has insufficient stock
 */
export async function validateStockBeforeCommit(
  data: CheckoutFormData
): Promise<void> {
  const db = getDatabase();
  const insufficient: InsufficientStockItem[] = [];

  for (const item of data.saleFormData.items) {
    const current = await invQ.getProductById(db, item.product.id);

    if (!current) {
      // Product was deleted after the cart was built
      insufficient.push({
        productId:   item.product.id,
        productName: item.product.product_name,
        requested:   item.quantity,
        available:   0,
        unit:        item.product.unit_of_measure,
      });
      continue;
    }

    if (current.quantity < item.quantity) {
      insufficient.push({
        productId:   item.product.id,
        productName: item.product.product_name,
        requested:   item.quantity,
        available:   current.quantity,
        unit:        current.unit_of_measure,
      });
    }
  }

  if (insufficient.length > 0) {
    throw new InsufficientStockError(insufficient);
  }
}

// ============================================================================
// INTERNAL HELPERS
// ============================================================================

type MethodKey = PaymentLeg['method'];

/** Priority order for tie-breaking when deriving the primary payment method. */
const METHOD_PRIORITY: Record<MethodKey, number> = {
  cash: 0, mobile_money: 1, card: 2, other: 3,
};

/**
 * Derive the primary payment method from a list of legs.
 * Picks the leg with the highest amountMinor.
 * Ties broken by priority: cash > mobile_money > card > other.
 */
function derivePrimaryMethod(legs: PaymentLeg[]): MethodKey {
  if (legs.length === 0) return 'cash';
  return [...legs].sort((a, b) => {
    if (b.amountMinor !== a.amountMinor) return b.amountMinor - a.amountMinor;
    return METHOD_PRIORITY[a.method] - METHOD_PRIORITY[b.method];
  })[0].method;
}

/**
 * Derive the payment_status enum value for the sales row.
 */
function derivePaymentStatus(
  amountTendered: number,
  totalPayable: number,
): 'paid' | 'partial' | 'unpaid' {
  if (amountTendered >= totalPayable) return 'paid';
  if (amountTendered > 0) return 'partial';
  return 'unpaid';
}

/**
 * Map our internal PaymentLeg method to the DB payment_method enum.
 * The sales schema only has: 'cash' | 'card' | 'check' | 'credit' | 'mobile_money'
 * We map 'other' → 'check' as the generic fallback.
 */
function toSchemaMethod(
  method: MethodKey
): 'cash' | 'card' | 'check' | 'credit' | 'mobile_money' {
  switch (method) {
    case 'cash':         return 'cash';
    case 'mobile_money': return 'mobile_money';
    case 'card':         return 'card';
    case 'other':        return 'check';
  }
}

// ============================================================================
// COMMIT SALE
// ============================================================================

/**
 * Atomically commit a sale to the database.
 *
 * Steps inside the transaction:
 *   1. INSERT one sales row
 *   2. INSERT one sale_items row per cart line
 *   3. UPDATE products.quantity (decrement by quantity_sold)
 *   4. INSERT one stock_movements row per cart line (movement_type = 'sale')
 *
 * Post-transaction (non-fatal):
 *   5. Write audit log
 *
 * @param businessId  - From authStore.businessId
 * @param userId      - From authStore.currentUser.id
 * @param data        - Checkout form data including cart snapshot and payment legs
 * @returns SaleCommitResult on success
 * @throws Any error from the DB transaction (caller keeps cart intact and retries)
 */
export async function commitSale(
  businessId: string,
  userId: string,
  data: CheckoutFormData,
): Promise<SaleCommitResult> {
  const { saleFormData, legs, notes } = data;
  const { items, totals, currency } = saleFormData;

  if (items.length === 0) {
    throw new Error('Cannot commit a sale with an empty cart.');
  }

  const amountTendered    = legs.reduce((sum, l) => sum + l.amountMinor, 0);
  const paymentStatus     = derivePaymentStatus(amountTendered, totals.totalPayable);
  const primaryMethod     = derivePrimaryMethod(legs);
  const saleId            = uuid();
  const transactionNumber = generateTransactionNumber();
  const now               = new Date().toISOString();
  const saleDate          = now.slice(0, 10); // YYYY-MM-DD

  const db = getDatabase();

  // ── Atomic transaction ─────────────────────────────────────────────────────
  await db.transaction(async (tx) => {

    // ── Step 1: Insert the sales header row ──────────────────────
    await tx.insert(sales).values({
      id:                 saleId,
      business_id:        businessId,
      user_id:            userId,
      customer_id:        null,
      transaction_number: transactionNumber,
      sale_date:          saleDate,
      total_amount:       totals.totalPayable,
      currency,
      discount_amount:    totals.saleDiscount,
      discount_reason:    null,
      payment_method:     toSchemaMethod(primaryMethod),
      payment_status:     paymentStatus,
      notes:              notes ?? null,
      created_at:         now,
      updated_at:         now,
    });

    // ── Steps 2–4: Per cart line ──────────────────────────────────
    for (const item of items) {
      const newQuantity = item.product.quantity - item.quantity;

      // Step 2: sale_items line
      await tx.insert(sale_items).values({
        id:               uuid(),
        sale_id:          saleId,
        product_id:       item.product.id,
        quantity_sold:    item.quantity,
        unit_price:       item.unitPrice,
        line_total:       item.lineTotal,
        discount_applied: item.itemDiscount,
        created_at:       now,
      });

      // Step 3: decrement product stock
      await tx
        .update(products)
        .set({ quantity: newQuantity, updated_at: now })
        .where(eq(products.id, item.product.id));

      // Step 4: stock movement (type 'sale', negative quantity_changed)
      await tx.insert(stock_movements).values({
        id:                     uuid(),
        business_id:            businessId,
        product_id:             item.product.id,
        user_id:                userId,
        movement_type:          'sale',
        quantity_changed:       -(item.quantity), // negative — deduction
        previous_quantity:      item.product.quantity,
        new_quantity:           newQuantity,
        related_transaction_id: saleId,
        reason:                 null,
        movement_date:          saleDate,
        created_at:             now,
      });
    }
  });
  // ── End of transaction ─────────────────────────────────────────────────────

  // ── Step 5: Audit log (non-fatal) ──────────────────────────────
  await createInventoryAuditLog({
    businessId,
    userId,
    actionType:  'create',
    tableName:   'sales',
    recordId:    saleId,
    newValues: {
      transactionNumber,
      totalPayable: totals.totalPayable,
      currency,
      paymentStatus,
      itemCount: totals.itemCount,
      unitCount: totals.unitCount,
      primaryMethod,
    },
    description: `Sale ${transactionNumber} — ${totals.itemCount} item(s), ` +
                 `${currency} ${(totals.totalPayable / 100).toFixed(2)}, ` +
                 `status: ${paymentStatus}`,
  });

  return {
    saleId,
    transactionNumber,
    totalAmount:   totals.totalPayable,
    currency,
    paymentStatus,
    primaryMethod,
    legs,
    saleDate,
    itemCount:     totals.itemCount,
    unitCount:     totals.unitCount,
  };
}

export default {
  generateTransactionNumber,
  validateStockBeforeCommit,
  commitSale,
};
