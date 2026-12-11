/**
 * Product Service
 *
 * Phase 4 — Wave 1: Inventory Management
 *
 * Business-logic layer for product create / update / archive / delete.
 * Wraps inventory query functions, enforces validation rules, records
 * opening-stock movements on creation, and writes audit log entries.
 *
 * Rules:
 *  - Prices are accepted as decimal major units and converted to integer
 *    minor units before storage.
 *  - Hard-delete is blocked when sales history or non-opening stock
 *    movements exist; callers must archive instead.
 *  - Every mutating operation writes an audit log entry (non-fatal if
 *    the audit write fails).
 */

import { getDatabase } from '../database';
import { v4 as uuid } from 'uuid';
import { eq } from 'drizzle-orm';
import { stock_movements } from '../database/schema';
import { toMinorUnits } from '../utils/currency';
import { createInventoryAuditLog } from './auditService';
import * as invQ from '../database/queries/inventory.queries';
import type { ProductFormData, ProductUpdateData, ValidationResult } from '../types/inventory';

// ============================================================================
// VALIDATION
// ============================================================================

/**
 * Validate product form data before create or update.
 *
 * Returns `{ isValid, errors, warnings }`.
 * Errors block the operation; warnings are surfaced to the user but do
 * not prevent saving.
 */
export function validateProductData(data: ProductFormData): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Required fields
  if (!data.product_name || data.product_name.trim() === '') {
    errors.push('Product name is required.');
  }
  if (!data.currency || !['USD', 'ZWG'].includes(data.currency)) {
    errors.push('Currency must be USD or ZWG.');
  }
  if (!data.unit_of_measure || data.unit_of_measure.trim() === '') {
    errors.push('Unit of measure is required.');
  }

  // Numeric ranges
  if (typeof data.buying_price !== 'number' || data.buying_price < 0) {
    errors.push('Buying price must be a non-negative number.');
  }
  if (typeof data.selling_price !== 'number' || data.selling_price < 0) {
    errors.push('Selling price must be a non-negative number.');
  }
  if (typeof data.quantity !== 'number' || data.quantity < 0) {
    errors.push('Quantity must be a non-negative number.');
  }
  if (typeof data.minimum_stock_level !== 'number' || data.minimum_stock_level < 0) {
    errors.push('Minimum stock level must be a non-negative number.');
  }

  // Warnings
  if (
    errors.length === 0 &&
    data.selling_price < data.buying_price
  ) {
    warnings.push('Selling price is lower than buying price — this product will be sold at a loss.');
  }
  if (
    errors.length === 0 &&
    data.quantity < data.minimum_stock_level
  ) {
    warnings.push('Initial quantity is below the minimum stock level — a low-stock alert will trigger immediately.');
  }

  return { isValid: errors.length === 0, errors, warnings };
}

// ============================================================================
// SKU GENERATION
// ============================================================================

/**
 * Generate a unique-enough SKU from a UUID.
 * Format: `XXXXXXXX-NNNN` (8 uppercase hex chars + 4 random digits).
 */
export function generateSKU(): string {
  const base = uuid().replace(/-/g, '').substring(0, 8).toUpperCase();
  const digits = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  return `${base}-${digits}`;
}

// ============================================================================
// CREATE PRODUCT
// ============================================================================

/**
 * Create a new product and, if an initial quantity is provided, record an
 * opening-stock movement.
 *
 * @param businessId - Business scope
 * @param userId     - User creating the product
 * @param data       - Validated product form data (prices in major units)
 * @returns The new product's id
 * @throws On validation failure, duplicate SKU, or database error
 */
export async function createProduct(
  businessId: string,
  userId: string,
  data: ProductFormData
): Promise<string> {
  const validation = validateProductData(data);
  if (!validation.isValid) {
    throw new Error(validation.errors[0]);
  }

  const db = getDatabase();

  // SKU uniqueness check
  const sku = data.sku && data.sku.trim() !== '' ? data.sku.trim() : generateSKU();
  const skuInUse = await invQ.checkSkuExists(db, businessId, sku);
  if (skuInUse) {
    throw new Error('SKU already exists for this business. Please use a different SKU.');
  }

  // Barcode warning (not a hard block)
  if (data.barcode && data.barcode.trim() !== '') {
    const { exists, productName } = await invQ.checkBarcodeExists(
      db,
      businessId,
      data.barcode.trim()
    );
    if (exists) {
      console.warn(
        `[productService] Barcode ${data.barcode} is already assigned to product "${productName}".`
      );
    }
  }

  const productId = uuid();
  const now = new Date().toISOString();

  const productData: typeof import('../database/schema').products.$inferInsert = {
    id: productId,
    business_id: businessId,
    product_name: data.product_name.trim(),
    sku,
    barcode: data.barcode && data.barcode.trim() !== '' ? data.barcode.trim() : null,
    category_id: data.category_id ?? null,
    buying_price: toMinorUnits(data.buying_price),
    selling_price: toMinorUnits(data.selling_price),
    currency: data.currency,
    quantity: data.quantity,
    minimum_stock_level: data.minimum_stock_level,
    unit_of_measure: data.unit_of_measure.trim(),
    expiry_date: data.expiry_date ?? null,
    description: data.description ?? null,
    is_active: true,
    created_at: now,
    updated_at: now,
  };

  await invQ.insertProduct(db, productData);

  // Record opening stock if initial quantity > 0
  if (data.quantity > 0) {
    await db.insert(stock_movements).values({
      id: uuid(),
      business_id: businessId,
      product_id: productId,
      user_id: userId,
      movement_type: 'opening_stock',
      quantity_changed: data.quantity,
      previous_quantity: 0,
      new_quantity: data.quantity,
      related_transaction_id: null,
      reason: 'Initial product registration',
      movement_date: now.split('T')[0],
      created_at: now,
    });
  }

  await createInventoryAuditLog({
    businessId,
    userId,
    actionType: 'create',
    tableName: 'products',
    recordId: productId,
    newValues: data as unknown as Record<string, unknown>,
    description: `Product "${data.product_name}" created`,
  });

  return productId;
}

// ============================================================================
// UPDATE PRODUCT
// ============================================================================

/**
 * Update mutable product fields.
 *
 * Rejects SKU changes that would conflict with another product.
 * Prices in `updates` are accepted as decimal major units.
 *
 * @param productId - Target product
 * @param userId    - User making the change
 * @param updates   - Partial product data
 */
export async function updateProduct(
  productId: string,
  userId: string,
  updates: ProductUpdateData
): Promise<void> {
  const db = getDatabase();

  const current = await invQ.getProductById(db, productId);
  if (!current) {
    throw new Error(`Product ${productId} not found.`);
  }

  // SKU uniqueness check (excluding this product)
  if (updates.sku && updates.sku.trim() !== '') {
    const inUse = await invQ.checkSkuExists(db, current.business_id, updates.sku.trim(), productId);
    if (inUse) {
      throw new Error('SKU already exists for another product in this business.');
    }
  }

  // Convert prices if provided
  const dbUpdates: Partial<typeof import('../database/schema').products.$inferInsert> = {
    ...updates,
  };
  if (updates.buying_price !== undefined) {
    dbUpdates.buying_price = toMinorUnits(updates.buying_price);
  }
  if (updates.selling_price !== undefined) {
    dbUpdates.selling_price = toMinorUnits(updates.selling_price);
  }

  await invQ.updateProductRecord(db, productId, dbUpdates);

  await createInventoryAuditLog({
    businessId: current.business_id,
    userId,
    actionType: 'update',
    tableName: 'products',
    recordId: productId,
    oldValues: current as unknown as Record<string, unknown>,
    newValues: updates as unknown as Record<string, unknown>,
    description: `Product "${current.product_name}" updated`,
  });
}

// ============================================================================
// ARCHIVE PRODUCT
// ============================================================================

/**
 * Soft-delete a product by marking it inactive.
 * The product remains searchable in historical records.
 *
 * @param productId - Target product
 * @param userId    - User performing the archive
 */
export async function archiveProduct(
  productId: string,
  userId: string
): Promise<void> {
  const db = getDatabase();

  const product = await invQ.getProductById(db, productId);
  if (!product) {
    throw new Error(`Product ${productId} not found.`);
  }

  await invQ.archiveProductRecord(db, productId);

  await createInventoryAuditLog({
    businessId: product.business_id,
    userId,
    actionType: 'update',
    tableName: 'products',
    recordId: productId,
    oldValues: { is_active: true },
    newValues: { is_active: false },
    description: `Product "${product.product_name}" archived`,
  });
}

// ============================================================================
// DELETE PRODUCT
// ============================================================================

/**
 * Hard-delete a product.
 *
 * Blocked when any of the following are true:
 *  - The product has sale_items history
 *  - The product has stock movements other than opening_stock
 *
 * In either case the caller should use `archiveProduct` instead.
 *
 * @param productId - Target product
 * @param userId    - User performing the delete
 */
export async function deleteProduct(
  productId: string,
  userId: string
): Promise<void> {
  const db = getDatabase();

  const hasSales = await invQ.checkProductHasSalesHistory(db, productId);
  if (hasSales) {
    throw new Error('Cannot delete product with sales history. Archive instead.');
  }

  const hasMovements = await invQ.checkProductHasStockMovements(db, productId);
  if (hasMovements) {
    throw new Error('Cannot delete product with stock history. Archive instead.');
  }

  const product = await invQ.getProductById(db, productId);
  if (!product) {
    throw new Error(`Product ${productId} not found.`);
  }

  await invQ.deleteProductRecord(db, productId);

  await createInventoryAuditLog({
    businessId: product.business_id,
    userId,
    actionType: 'delete',
    tableName: 'products',
    recordId: productId,
    oldValues: product as unknown as Record<string, unknown>,
    description: `Product "${product.product_name}" permanently deleted`,
  });
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  validateProductData,
  generateSKU,
  createProduct,
  updateProduct,
  archiveProduct,
  deleteProduct,
};
