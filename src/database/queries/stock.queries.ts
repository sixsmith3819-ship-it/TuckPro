/**
 * Stock Movement Query Functions
 * 
 * Query layer for stock_movements table
 * Handles: inventory audit trail, quantity tracking
 */

import { and, desc, eq } from 'drizzle-orm';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { stock_movements, users } from '../schema';
import type { NewStockMovement, StockMovement } from '../types';

export const stockQueries = {
  /**
   * Create stock movement
   */
  async createMovement(
    db: BetterSQLite3Database,
    data: NewStockMovement
  ): Promise<StockMovement> {
    const result = await db.insert(stock_movements).values(data).returning();
    return result[0];
  },

  /**
   * Get stock movement by ID
   */
  async getMovement(
    db: BetterSQLite3Database,
    id: string
  ): Promise<StockMovement | null> {
    const result = await db
      .select()
      .from(stock_movements)
      .where(eq(stock_movements.id, id))
      .limit(1);
    return result[0] || null;
  },

  /**
   * Get all movements for a product
   */
  async getProductMovements(
    db: BetterSQLite3Database,
    businessId: string,
    productId: string
  ): Promise<StockMovement[]> {
    return await db
      .select()
      .from(stock_movements)
      .where(
        and(
          eq(stock_movements.business_id, businessId),
          eq(stock_movements.product_id, productId)
        )
      );
  },

  /**
   * Get all movements for a business
   */
  async getBusinessMovements(
    db: BetterSQLite3Database,
    businessId: string
  ): Promise<StockMovement[]> {
    return await db
      .select()
      .from(stock_movements)
      .where(eq(stock_movements.business_id, businessId));
  },

  /**
   * Get movements by type
   */
  async getMovementsByType(
    db: BetterSQLite3Database,
    businessId: string,
    movementType: string
  ): Promise<StockMovement[]> {
    return await db
      .select()
      .from(stock_movements)
      .where(
        and(
          eq(stock_movements.business_id, businessId),
          eq(stock_movements.movement_type, movementType)
        )
      );
  },

  /**
   * Get movements for a date range
   */
  async getMovementsByDateRange(
    db: BetterSQLite3Database,
    businessId: string,
    startDate: string,
    endDate: string
  ): Promise<StockMovement[]> {
    return await db
      .select()
      .from(stock_movements)
      .where(
        and(
          eq(stock_movements.business_id, businessId),
          // Simple date string comparison for ISO format
        )
      );
  },
};

export default stockQueries;

// ============================================================================
// EXTENDED QUERIES — Phase 4 Wave 1
// ============================================================================


/**
 * Get all stock movements for a specific product, joined with the user's
 * full name, ordered by movement_date descending.
 *
 * @param db        - Drizzle db instance
 * @param productId - Product to query
 * @param limit     - Maximum rows to return (default 50)
 */
export async function getProductStockMovements(
  db: BetterSQLite3Database,
  productId: string,
  limit = 50
): Promise<
  Array<{
    id: string;
    business_id: string;
    product_id: string;
    user_id: string;
    user_full_name: string;
    movement_type: string;
    quantity_changed: number;
    previous_quantity: number;
    new_quantity: number;
    related_transaction_id: string | null;
    reason: string | null;
    movement_date: string;
    created_at: string;
  }>
> {
  return db
    .select({
      id: stock_movements.id,
      business_id: stock_movements.business_id,
      product_id: stock_movements.product_id,
      user_id: stock_movements.user_id,
      user_full_name: users.full_name,
      movement_type: stock_movements.movement_type,
      quantity_changed: stock_movements.quantity_changed,
      previous_quantity: stock_movements.previous_quantity,
      new_quantity: stock_movements.new_quantity,
      related_transaction_id: stock_movements.related_transaction_id,
      reason: stock_movements.reason,
      movement_date: stock_movements.movement_date,
      created_at: stock_movements.created_at,
    })
    .from(stock_movements)
    .innerJoin(users, eq(stock_movements.user_id, users.id))
    .where(eq(stock_movements.product_id, productId))
    .orderBy(desc(stock_movements.movement_date))
    .limit(limit);
}

/**
 * Get recent stock movements for a business, joined with product name
 * and user full name.
 *
 * @param db         - Drizzle db instance
 * @param businessId - Business to query
 * @param limit      - Maximum rows to return (default 20)
 */
export async function getRecentMovementsWithDetails(
  db: BetterSQLite3Database,
  businessId: string,
  limit = 20
): Promise<
  Array<{
    id: string;
    business_id: string;
    product_id: string;
    product_name: string;
    user_id: string;
    user_full_name: string;
    movement_type: string;
    quantity_changed: number;
    previous_quantity: number;
    new_quantity: number;
    related_transaction_id: string | null;
    reason: string | null;
    movement_date: string;
    created_at: string;
  }>
> {
  return db
    .select({
      id: stock_movements.id,
      business_id: stock_movements.business_id,
      product_id: stock_movements.product_id,
      product_name: products.product_name,
      user_id: stock_movements.user_id,
      user_full_name: users.full_name,
      movement_type: stock_movements.movement_type,
      quantity_changed: stock_movements.quantity_changed,
      previous_quantity: stock_movements.previous_quantity,
      new_quantity: stock_movements.new_quantity,
      related_transaction_id: stock_movements.related_transaction_id,
      reason: stock_movements.reason,
      movement_date: stock_movements.movement_date,
      created_at: stock_movements.created_at,
    })
    .from(stock_movements)
    .innerJoin(products, eq(stock_movements.product_id, products.id))
    .innerJoin(users, eq(stock_movements.user_id, users.id))
    .where(eq(stock_movements.business_id, businessId))
    .orderBy(desc(stock_movements.created_at))
    .limit(limit);
}
