/**
 * Inventory Type Definitions
 *
 * Phase 4 — Wave 1: Inventory Management
 *
 * Shared interfaces and types for products, stock movements,
 * dashboard metrics, import/export, and service return shapes.
 */

// ============================================================================
// FORM DATA TYPES
// ============================================================================

export interface ProductFormData {
  product_name: string;
  sku?: string;
  barcode?: string;
  category_id?: string;
  /** Decimal major units, e.g. 12.50 → stored as 1250 */
  buying_price: number;
  /** Decimal major units, e.g. 15.00 → stored as 1500 */
  selling_price: number;
  currency: 'USD' | 'ZWG';
  /** Decimal quantity, e.g. 2.5 kg */
  quantity: number;
  minimum_stock_level: number;
  unit_of_measure: string;
  /** ISO 8601 date string, e.g. "2025-12-31" */
  expiry_date?: string;
  description?: string;
}

export interface ProductUpdateData {
  product_name?: string;
  sku?: string;
  barcode?: string;
  category_id?: string;
  /** Decimal major units */
  buying_price?: number;
  /** Decimal major units */
  selling_price?: number;
  currency?: 'USD' | 'ZWG';
  minimum_stock_level?: number;
  unit_of_measure?: string;
  expiry_date?: string;
  description?: string;
}

export interface StockReceivingFormData {
  product_id: string;
  quantity_received: number;
  /** Decimal major units per unit */
  purchase_price: number;
  supplier_id?: string;
  /** ISO 8601 date string */
  date_received: string;
  reference_number?: string;
  notes?: string;
}

export interface StockAdjustmentFormData {
  product_id: string;
  new_quantity: number;
  adjustment_type: 'correction' | 'damage' | 'expired' | 'missing' | 'return';
  reason: string;
  /** ISO 8601 date string */
  adjustment_date: string;
}

// ============================================================================
// DASHBOARD / METRICS
// ============================================================================

export interface DashboardMetrics {
  totalProducts: number;
  totalStockUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  stockValue: { USD: number; ZWG: number };
}

// ============================================================================
// ALERTS
// ============================================================================

export interface LowStockAlert {
  productId: string;
  productName: string;
  currentQuantity: number;
  minimumLevel: number;
  unit: string;
  severity: 'critical' | 'high' | 'medium';
  suggestedRestock: number;
}

// ============================================================================
// VALIDATION
// ============================================================================

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// ============================================================================
// IMPORT / EXPORT
// ============================================================================

export interface ImportResult {
  totalRows: number;
  imported: number;
  skipped: number;
  errors: Array<{ row: number; error: string }>;
}

export interface CSVData {
  headers: string[];
  rows: Array<{ rowNumber: number; data: Record<string, string> }>;
}

/** Maps a CSV column name to a product field name */
export type ColumnMapping = Record<string, string>;

export interface ImportOptions {
  skipWarnings: boolean;
  autoCreateCategories: boolean;
}

// ============================================================================
// PAGINATION
// ============================================================================

export interface PaginatedProducts {
  items: unknown[];
  total: number;
  page: number;
  totalPages: number;
}

// ============================================================================
// FILTERS
// ============================================================================

export interface ProductFilters {
  categoryId?: string | null;
  stockStatus?: 'all' | 'in_stock' | 'low_stock' | 'out_of_stock';
  currency?: 'all' | 'USD' | 'ZWG';
  isActive?: boolean;
  sortBy?: string;
  searchQuery?: string;
}
