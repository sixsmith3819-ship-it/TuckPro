/**
 * Category Service
 *
 * Phase 4 — Wave 2: Inventory Management
 *
 * Business-logic layer for category CRUD.
 * Enforces name uniqueness within a business, writes audit log entries,
 * and provides an idempotent resolveOrCreateCategory helper for use
 * during product import.
 */

import { getDatabase } from '../database';
import { v4 as uuid } from 'uuid';
import * as catQ from '../database/queries/category.queries';
import { createInventoryAuditLog } from './auditService';
import type { Category } from '../database/types';

// ============================================================================
// READ
// ============================================================================

/**
 * Get all categories for a business, alphabetically ordered.
 *
 * @param businessId - Business scope
 */
export async function getCategories(businessId: string): Promise<Category[]> {
  const db = getDatabase();
  return catQ.getCategories(db, businessId);
}

// ============================================================================
// CREATE
// ============================================================================

/**
 * Create a new category.
 *
 * Throws if a category with the same name (case-insensitive) already exists
 * in this business.
 *
 * @param businessId  - Business scope
 * @param userId      - User creating the category
 * @param name        - Category name
 * @param description - Optional description
 * @returns The new category's id
 */
export async function createCategory(
  businessId: string,
  userId: string,
  name: string,
  description?: string
): Promise<string> {
  const db = getDatabase();

  const existing = await catQ.getCategoryByName(db, businessId, name);
  if (existing) {
    throw new Error('Category already exists.');
  }

  const categoryId = uuid();
  await catQ.insertCategory(db, {
    id: categoryId,
    business_id: businessId,
    category_name: name.trim(),
    description,
  });

  await createInventoryAuditLog({
    businessId,
    userId,
    actionType: 'create',
    tableName: 'categories',
    recordId: categoryId,
    newValues: { category_name: name, description },
    description: `Category "${name}" created`,
  });

  return categoryId;
}

// ============================================================================
// UPDATE
// ============================================================================

/**
 * Update a category's name and/or description.
 *
 * @param categoryId  - Target category
 * @param userId      - User making the change
 * @param name        - New name (optional)
 * @param description - New description (optional)
 */
export async function updateCategory(
  categoryId: string,
  userId: string,
  name?: string,
  description?: string
): Promise<void> {
  const db = getDatabase();

  const updates: { category_name?: string; description?: string } = {};
  if (name !== undefined) updates.category_name = name.trim();
  if (description !== undefined) updates.description = description;

  await catQ.updateCategoryRecord(db, categoryId, updates);

  // We need businessId for the audit log — look it up from the existing record.
  const category = await catQ.getCategoryById(db, categoryId);
  const businessId = category?.business_id ?? 'unknown';

  await createInventoryAuditLog({
    businessId,
    userId,
    actionType: 'update',
    tableName: 'categories',
    recordId: categoryId,
    newValues: updates as Record<string, unknown>,
    description: `Category "${name ?? categoryId}" updated`,
  });
}

// ============================================================================
// RESOLVE OR CREATE (idempotent)
// ============================================================================

/**
 * Return the id of an existing category matching `categoryName`, or create
 * one and return its new id.
 *
 * Uses 'system' as the userId for the audit log entry when a new category
 * is created implicitly (e.g. during product import).
 *
 * @param businessId   - Business scope
 * @param categoryName - Category name to find or create
 */
export async function resolveOrCreateCategory(
  businessId: string,
  categoryName: string
): Promise<string> {
  const db = getDatabase();

  const existing = await catQ.getCategoryByName(db, businessId, categoryName);
  if (existing) {
    return existing.id;
  }

  return createCategory(businessId, 'system', categoryName);
}

// ============================================================================
// AGGREGATES
// ============================================================================

/**
 * Count active products per category for a business.
 *
 * @param businessId - Business scope
 * @returns Map of category_id → product count
 */
export async function getProductCountPerCategory(
  businessId: string
): Promise<Record<string, number>> {
  const db = getDatabase();
  return catQ.getProductCountPerCategory(db, businessId);
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  getCategories,
  createCategory,
  updateCategory,
  resolveOrCreateCategory,
  getProductCountPerCategory,
};
