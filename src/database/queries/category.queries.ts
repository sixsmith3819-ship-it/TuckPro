/**
 * Category Query Functions
 *
 * Phase 4 — Wave 1: Inventory Management
 *
 * Query layer for the categories table.
 * Provides CRUD helpers and a product-count lookup per category.
 */

import { eq, and, asc, sql, count } from 'drizzle-orm';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { categories, products } from '../schema';

export type Category = typeof categories.$inferSelect;

// ============================================================================
// READ QUERIES
// ============================================================================

/**
 * Get all categories for a business, ordered alphabetically by name.
 */
export async function getCategories(
  db: BetterSQLite3Database,
  businessId: string
): Promise<Category[]> {
  return db
    .select()
    .from(categories)
    .where(eq(categories.business_id, businessId))
    .orderBy(asc(categories.category_name));
}

/**
 * Get a single category by its primary key.
 * Returns null when not found.
 */
export async function getCategoryById(
  db: BetterSQLite3Database,
  categoryId: string
): Promise<Category | null> {
  const result = await db
    .select()
    .from(categories)
    .where(eq(categories.id, categoryId))
    .limit(1);
  return result[0] ?? null;
}

/**
 * Find a category by name within a business (case-insensitive via LOWER()).
 * Returns the first match or null.
 */
export async function getCategoryByName(
  db: BetterSQLite3Database,
  businessId: string,
  name: string
): Promise<Category | null> {
  const result = await db
    .select()
    .from(categories)
    .where(
      and(
        eq(categories.business_id, businessId),
        sql`LOWER(${categories.category_name}) = LOWER(${name})`
      )
    )
    .limit(1);
  return result[0] ?? null;
}

// ============================================================================
// WRITE HELPERS
// ============================================================================

/**
 * Insert a new category row and return its id.
 */
export async function insertCategory(
  db: BetterSQLite3Database,
  data: {
    id: string;
    business_id: string;
    category_name: string;
    description?: string;
  }
): Promise<string> {
  const now = new Date().toISOString();
  await db.insert(categories).values({
    id: data.id,
    business_id: data.business_id,
    category_name: data.category_name,
    description: data.description ?? null,
    created_at: now,
    updated_at: now,
  });
  return data.id;
}

/**
 * Update a category's name and/or description.
 */
export async function updateCategoryRecord(
  db: BetterSQLite3Database,
  categoryId: string,
  updates: { category_name?: string; description?: string }
): Promise<void> {
  await db
    .update(categories)
    .set({ ...updates, updated_at: new Date().toISOString() })
    .where(eq(categories.id, categoryId));
}

// ============================================================================
// AGGREGATE HELPERS
// ============================================================================

/**
 * Count active products in each category for a given business.
 *
 * Returns a map of category_id → active product count.
 * Categories with zero active products are not included in the map.
 */
export async function getProductCountPerCategory(
  db: BetterSQLite3Database,
  businessId: string
): Promise<Record<string, number>> {
  const rows = await db
    .select({
      category_id: products.category_id,
      productCount: count(),
    })
    .from(products)
    .where(
      and(
        eq(products.business_id, businessId),
        eq(products.is_active, true)
      )
    )
    .groupBy(products.category_id);

  const result: Record<string, number> = {};
  for (const row of rows) {
    if (row.category_id !== null) {
      result[row.category_id] = Number(row.productCount);
    }
  }
  return result;
}

export default {
  getCategories,
  getCategoryById,
  getCategoryByName,
  insertCategory,
  updateCategoryRecord,
  getProductCountPerCategory,
};
