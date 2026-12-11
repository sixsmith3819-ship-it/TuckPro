/**
 * Inventory Query Functions
 *
 * Phase 4 — Wave 1: Inventory Management
 *
 * Covers dashboard metrics, paginated product listing, barcode/SKU
 * lookups, low-stock / out-of-stock queries, and product CRUD helpers.
 * All functions accept a typed Drizzle db instance so they compose
 * cleanly inside transactions.
 */

import { eq, and, sql, like, desc, lt, gt, or, ne, count } from 'drizzle-orm';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import {
  products,
  categories,
  stock_movements,
  users,
  audit_logs,
  sale_items,
  purchase_items,
} from '../schema';
import type { ProductFilters } from '../../types/inventory';

// Re-export the inferred Product row type for use in services.
export type Product = typeof products.$inferSelect;

// ============================================================================
// DASHBOARD METRICS
// ============================================================================

/**
 * Compute high-level inventory metrics in two lightweight queries.
 *
 * Returns:
 *   totalProducts     – count of active products
 *   totalStockUnits   – sum of all active-product quantities
 *   lowStockCount     – products where 0 < quantity < minimum_stock_level
 *   outOfStockCount   – active products with quantity = 0
 *   stockValue        – total cost value (buying_price × quantity) grouped by currency
 */
export async function getDashboardMetrics(
  db: BetterSQLite3Database,
  businessId: string
): Promise<{
  totalProducts: number;
  totalStockUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  stockValue: { USD: number; ZWG: number };
}> {
  // Single aggregate query for the four numeric metrics
  const metricsResult = await db
    .select({
      totalProducts: sql<number>`COUNT(CASE WHEN ${products.is_active} = 1 THEN 1 END)`,
      totalStockUnits: sql<number>`COALESCE(SUM(CASE WHEN ${products.is_active} = 1 THEN ${products.quantity} ELSE 0 END), 0)`,
      lowStockCount: sql<number>`COUNT(CASE WHEN ${products.is_active} = 1 AND ${products.quantity} > 0 AND ${products.quantity} < ${products.minimum_stock_level} THEN 1 END)`,
      outOfStockCount: sql<number>`COUNT(CASE WHEN ${products.is_active} = 1 AND ${products.quantity} = 0 THEN 1 END)`,
    })
    .from(products)
    .where(eq(products.business_id, businessId));

  const metrics = metricsResult[0] ?? {
    totalProducts: 0,
    totalStockUnits: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
  };

  // Stock value grouped by currency (buying_price minor units × quantity)
  const valueResult = await db
    .select({
      currency: products.currency,
      value: sql<number>`COALESCE(SUM(CAST(${products.buying_price} AS REAL) * ${products.quantity}), 0)`,
    })
    .from(products)
    .where(and(eq(products.business_id, businessId), eq(products.is_active, true)))
    .groupBy(products.currency);

  const stockValue = { USD: 0, ZWG: 0 };
  for (const row of valueResult) {
    if (row.currency === 'USD') stockValue.USD = row.value;
    else if (row.currency === 'ZWG') stockValue.ZWG = row.value;
  }

  return {
    totalProducts: Number(metrics.totalProducts),
    totalStockUnits: Number(metrics.totalStockUnits),
    lowStockCount: Number(metrics.lowStockCount),
    outOfStockCount: Number(metrics.outOfStockCount),
    stockValue,
  };
}

// ============================================================================
// PAGINATED PRODUCT LISTING
// ============================================================================

/**
 * Fetch a filtered, sorted, paginated page of products.
 *
 * @param db         - Drizzle db instance
 * @param businessId - Business scope
 * @param filters    - Filter and sort options
 * @param page       - 1-based page number
 * @param pageSize   - Rows per page (default 20)
 */
export async function getProductsPaginated(
  db: BetterSQLite3Database,
  businessId: string,
  filters: ProductFilters = {},
  page = 1,
  pageSize = 20
): Promise<{ items: Product[]; total: number; page: number; totalPages: number }> {
  // Build WHERE conditions
  const conditions = [eq(products.business_id, businessId)];

  // Active / inactive filter (default active only)
  const isActive = filters.isActive !== undefined ? filters.isActive : true;
  conditions.push(eq(products.is_active, isActive));

  if (filters.categoryId) {
    conditions.push(eq(products.category_id, filters.categoryId));
  }

  if (filters.currency && filters.currency !== 'all') {
    conditions.push(eq(products.currency, filters.currency));
  }

  if (filters.searchQuery && filters.searchQuery.trim() !== '') {
    const pattern = `%${filters.searchQuery.trim()}%`;
    conditions.push(
      or(
        like(products.product_name, pattern),
        like(products.sku, pattern),
        like(products.barcode, pattern)
      )!
    );
  }

  if (filters.stockStatus && filters.stockStatus !== 'all') {
    switch (filters.stockStatus) {
      case 'in_stock':
        conditions.push(gt(products.quantity, products.minimum_stock_level));
        break;
      case 'low_stock':
        conditions.push(and(gt(products.quantity, sql`0`), lt(products.quantity, products.minimum_stock_level))!);
        break;
      case 'out_of_stock':
        conditions.push(eq(products.quantity, 0));
        break;
    }
  }

  const where = and(...conditions);

  // Count query
  const countResult = await db
    .select({ total: count() })
    .from(products)
    .where(where);

  const total = Number(countResult[0]?.total ?? 0);
  const totalPages = Math.ceil(total / pageSize) || 1;
  const offset = (Math.max(1, page) - 1) * pageSize;

  // Determine ORDER BY
  let orderBy;
  switch (filters.sortBy) {
    case 'name_desc':
      orderBy = sql`${products.product_name} DESC`;
      break;
    case 'quantity_asc':
      orderBy = sql`${products.quantity} ASC`;
      break;
    case 'quantity_desc':
      orderBy = sql`${products.quantity} DESC`;
      break;
    case 'price_asc':
      orderBy = sql`${products.selling_price} ASC`;
      break;
    case 'price_desc':
      orderBy = sql`${products.selling_price} DESC`;
      break;
    case 'created_desc':
      orderBy = sql`${products.created_at} DESC`;
      break;
    default:
      orderBy = sql`${products.product_name} ASC`;
  }

  const items = await db
    .select()
    .from(products)
    .where(where)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset(offset);

  return { items, total, page, totalPages };
}

// ============================================================================
// SINGLE PRODUCT LOOKUPS
// ============================================================================

/**
 * Fetch a product by its primary key. Returns null when not found.
 */
export async function getProductById(
  db: BetterSQLite3Database,
  productId: string
): Promise<Product | null> {
  const result = await db
    .select()
    .from(products)
    .where(eq(products.id, productId))
    .limit(1);
  return result[0] ?? null;
}

/**
 * Fetch the active product matching a barcode within a business.
 * Returns null when not found.
 */
export async function getProductByBarcode(
  db: BetterSQLite3Database,
  businessId: string,
  barcode: string
): Promise<Product | null> {
  const result = await db
    .select()
    .from(products)
    .where(
      and(
        eq(products.business_id, businessId),
        eq(products.barcode, barcode),
        eq(products.is_active, true)
      )
    )
    .limit(1);
  return result[0] ?? null;
}

// ============================================================================
// UNIQUENESS CHECKS
// ============================================================================

/**
 * Check whether a SKU is already in use within a business.
 *
 * @param excludeId - Optionally exclude a product id (useful during updates)
 */
export async function checkSkuExists(
  db: BetterSQLite3Database,
  businessId: string,
  sku: string,
  excludeId?: string
): Promise<boolean> {
  const conditions = [
    eq(products.business_id, businessId),
    eq(products.sku, sku),
  ];
  if (excludeId) {
    conditions.push(ne(products.id, excludeId));
  }

  const result = await db
    .select({ total: count() })
    .from(products)
    .where(and(...conditions));

  return Number(result[0]?.total ?? 0) > 0;
}

/**
 * Check whether a barcode is already in use within a business.
 *
 * Returns `{ exists, productName }` so callers can surface a useful message.
 *
 * @param excludeId - Optionally exclude a product id (useful during updates)
 */
export async function checkBarcodeExists(
  db: BetterSQLite3Database,
  businessId: string,
  barcode: string,
  excludeId?: string
): Promise<{ exists: boolean; productName: string | null }> {
  const conditions = [
    eq(products.business_id, businessId),
    eq(products.barcode, barcode),
  ];
  if (excludeId) {
    conditions.push(ne(products.id, excludeId));
  }

  const result = await db
    .select({ product_name: products.product_name })
    .from(products)
    .where(and(...conditions))
    .limit(1);

  if (result.length === 0) return { exists: false, productName: null };
  return { exists: true, productName: result[0].product_name };
}

// ============================================================================
// LOW STOCK / OUT OF STOCK
// ============================================================================

/**
 * Products where 0 < quantity < minimum_stock_level, ordered by deficit descending.
 */
export async function getLowStockProducts(
  db: BetterSQLite3Database,
  businessId: string
): Promise<Product[]> {
  return db
    .select()
    .from(products)
    .where(
      and(
        eq(products.business_id, businessId),
        eq(products.is_active, true),
        gt(products.quantity, 0),
        lt(products.quantity, products.minimum_stock_level)
      )
    )
    .orderBy(sql`(${products.minimum_stock_level} - ${products.quantity}) DESC`);
}

/**
 * Active products with quantity = 0.
 */
export async function getOutOfStockProducts(
  db: BetterSQLite3Database,
  businessId: string
): Promise<Product[]> {
  return db
    .select()
    .from(products)
    .where(
      and(
        eq(products.business_id, businessId),
        eq(products.is_active, true),
        eq(products.quantity, 0)
      )
    );
}

// ============================================================================
// HISTORY CHECKS (guard before delete)
// ============================================================================

/**
 * Returns true if any sale_items row references this product.
 * Used to block hard-deletes of products with sales history.
 */
export async function checkProductHasSalesHistory(
  db: BetterSQLite3Database,
  productId: string
): Promise<boolean> {
  const result = await db
    .select({ total: count() })
    .from(sale_items)
    .where(eq(sale_items.product_id, productId));
  return Number(result[0]?.total ?? 0) > 0;
}

/**
 * Returns true if any stock_movements row (excluding opening_stock) references this product.
 * Used to block hard-deletes of products with operational history.
 */
export async function checkProductHasStockMovements(
  db: BetterSQLite3Database,
  productId: string
): Promise<boolean> {
  const result = await db
    .select({ total: count() })
    .from(stock_movements)
    .where(
      and(
        eq(stock_movements.product_id, productId),
        ne(stock_movements.movement_type, 'opening_stock')
      )
    );
  return Number(result[0]?.total ?? 0) > 0;
}

// ============================================================================
// PRODUCT WRITE HELPERS
// ============================================================================

/**
 * Insert a new product row and return its id.
 */
export async function insertProduct(
  db: BetterSQLite3Database,
  data: typeof products.$inferInsert
): Promise<string> {
  await db.insert(products).values(data);
  return data.id as string;
}

/**
 * Apply a partial update to a product, stamping updated_at.
 */
export async function updateProductRecord(
  db: BetterSQLite3Database,
  productId: string,
  updates: Partial<Omit<Product, 'id' | 'business_id' | 'created_at'>>
): Promise<void> {
  await db
    .update(products)
    .set({ ...updates, updated_at: new Date().toISOString() })
    .where(eq(products.id, productId));
}

/**
 * Soft-delete a product by setting is_active = false.
 */
export async function archiveProductRecord(
  db: BetterSQLite3Database,
  productId: string
): Promise<void> {
  await db
    .update(products)
    .set({ is_active: false, updated_at: new Date().toISOString() })
    .where(eq(products.id, productId));
}

/**
 * Hard-delete a product row.
 * Only call this after verifying no sales or stock-movement history exists.
 */
export async function deleteProductRecord(
  db: BetterSQLite3Database,
  productId: string
): Promise<void> {
  await db.delete(products).where(eq(products.id, productId));
}

// ============================================================================
// RECENT STOCK MOVEMENTS (business-level)
// ============================================================================

/**
 * Recent stock movements for a business, joined with product name and user full name.
 *
 * @param limit - Maximum rows to return (default 20)
 */
export async function getRecentStockMovementsForBusiness(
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
    .orderBy(desc(stock_movements.movement_date))
    .limit(limit);
}

export default {
  getDashboardMetrics,
  getProductsPaginated,
  getProductById,
  getProductByBarcode,
  checkSkuExists,
  checkBarcodeExists,
  getLowStockProducts,
  getOutOfStockProducts,
  checkProductHasSalesHistory,
  checkProductHasStockMovements,
  insertProduct,
  updateProductRecord,
  archiveProductRecord,
  deleteProductRecord,
  getRecentStockMovementsForBusiness,
};
