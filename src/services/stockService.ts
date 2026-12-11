/**
 * Stock Service
 *
 * Phase 4 — Wave 1: Inventory Management
 *
 * Business-logic layer for stock receiving, stock adjustment, and
 * movement history queries.
 *
 * Rules:
 *  - receiveStock always records a 'stock_received' movement and updates
 *    the product quantity inside a single transaction.
 *  - adjustStock maps the UI adjustment_type to the schema's movement_type
 *    enum, validates inputs, and runs atomically.
 *  - Both operations write an audit log entry after the transaction.
 *  - Audit log failures never abort the transaction.
 */

import { getDatabase } from '../database';
import { v4 as uuid } from 'uuid';
import { eq } from 'drizzle-orm';
import { products, stock_movements } from '../database/schema';
import { createInventoryAuditLog } from './auditService';
import * as invQ from '../database/queries/inventory.queries';
import { getProductStockMovements } from '../database/queries/stock.queries';
import type { StockReceivingFormData, StockAdjustmentFormData } from '../types/inventory';

// ============================================================================
// TYPES
// ============================================================================

type MovementType = typeof stock_movements.$inferInsert['movement_type'];

/** Maps UI adjustment_type values to stock_movements.movement_type enum values. */
const ADJUSTMENT_TYPE_MAP: Record<StockAdjustmentFormData['adjustment_type'], MovementType> = {
  correction: 'manual_adjustment',
  damage: 'damaged',
  expired: 'expired',
  missing: 'manual_adjustment',
  return: 'customer_return',
};

// ============================================================================
// RECEIVE STOCK
// ============================================================================

/**
 * Record stock received from a supplier or other source.
 *
 * Runs atomically:
 *  1. Increments product.quantity by data.quantity_received
 *  2. Inserts a 'stock_received' stock_movement row
 *
 * @param businessId - Business scope
 * @param userId     - User receiving the stock
 * @param data       - Stock receiving form data
 * @throws If the product is not found or quantity_received ≤ 0
 */
export async function receiveStock(
  businessId: string,
  userId: string,
  data: StockReceivingFormData
): Promise<void> {
  if (data.quantity_received <= 0) {
    throw new Error('Quantity received must be greater than zero.');
  }

  const db = getDatabase();

  const product = await invQ.getProductById(db, data.product_id);
  if (!product) {
    throw new Error(`Product ${data.product_id} not found.`);
  }

  const newQuantity = product.quantity + data.quantity_received;
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    await tx
      .update(products)
      .set({ quantity: newQuantity, updated_at: now })
      .where(eq(products.id, data.product_id));

    await tx.insert(stock_movements).values({
      id: uuid(),
      business_id: businessId,
      product_id: data.product_id,
      user_id: userId,
      movement_type: 'stock_received',
      quantity_changed: data.quantity_received,
      previous_quantity: product.quantity,
      new_quantity: newQuantity,
      related_transaction_id: data.reference_number ?? null,
      reason: data.notes ?? null,
      movement_date: data.date_received,
      created_at: now,
    });
  });

  await createInventoryAuditLog({
    businessId,
    userId,
    actionType: 'stock_receive',
    tableName: 'stock_movements',
    recordId: data.product_id,
    newValues: data as unknown as Record<string, unknown>,
    description: `Stock received for product "${product.product_name}": +${data.quantity_received} ${product.unit_of_measure}`,
  });
}

// ============================================================================
// ADJUST STOCK
// ============================================================================

/**
 * Manually adjust a product's stock quantity.
 *
 * Validates:
 *  - reason must be at least 10 characters
 *  - new_quantity must be ≥ 0
 *
 * Runs atomically:
 *  1. Sets product.quantity to data.new_quantity
 *  2. Inserts a stock_movement row with the mapped movement_type
 *
 * @param businessId - Business scope
 * @param userId     - User making the adjustment
 * @param data       - Stock adjustment form data
 * @throws On validation failure or missing product
 */
export async function adjustStock(
  businessId: string,
  userId: string,
  data: StockAdjustmentFormData
): Promise<void> {
  if (!data.reason || data.reason.trim().length < 10) {
    throw new Error('Adjustment reason must be at least 10 characters.');
  }
  if (data.new_quantity < 0) {
    throw new Error('New quantity cannot be negative.');
  }

  const db = getDatabase();

  const product = await invQ.getProductById(db, data.product_id);
  if (!product) {
    throw new Error(`Product ${data.product_id} not found.`);
  }

  const quantityChanged = data.new_quantity - product.quantity;
  const movementType: MovementType = ADJUSTMENT_TYPE_MAP[data.adjustment_type];
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    await tx
      .update(products)
      .set({ quantity: data.new_quantity, updated_at: now })
      .where(eq(products.id, data.product_id));

    await tx.insert(stock_movements).values({
      id: uuid(),
      business_id: businessId,
      product_id: data.product_id,
      user_id: userId,
      movement_type: movementType,
      quantity_changed: quantityChanged,
      previous_quantity: product.quantity,
      new_quantity: data.new_quantity,
      related_transaction_id: null,
      reason: data.reason.trim(),
      movement_date: data.adjustment_date,
      created_at: now,
    });
  });

  await createInventoryAuditLog({
    businessId,
    userId,
    actionType: 'stock_adjust',
    tableName: 'stock_movements',
    recordId: data.product_id,
    newValues: data as unknown as Record<string, unknown>,
    description: `Stock adjustment (${data.adjustment_type}) for "${product.product_name}": ${quantityChanged >= 0 ? '+' : ''}${quantityChanged} ${product.unit_of_measure}`,
  });
}

// ============================================================================
// MOVEMENT HISTORY
// ============================================================================

/**
 * Retrieve the stock movement history for a product.
 *
 * @param productId - Product to query
 * @param limit     - Maximum rows to return (default 50)
 * @returns Array of movement rows joined with user full name
 */
export async function getStockMovementHistory(
  productId: string,
  limit = 50
): Promise<Awaited<ReturnType<typeof getProductStockMovements>>> {
  const db = getDatabase();
  return getProductStockMovements(db, productId, limit);
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  receiveStock,
  adjustStock,
  getStockMovementHistory,
};
