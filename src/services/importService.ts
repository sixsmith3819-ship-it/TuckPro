/**
 * Import Service
 *
 * Phase 4 — Wave 4: Inventory Management
 *
 * Handles CSV file selection, parsing, column mapping, row validation,
 * and batch product import.
 *
 * Uses graceful degradation for expo-document-picker and expo-file-system.
 */

import * as productService from './productService';
import * as categoryService from './categoryService';
import type { ProductFormData, ValidationResult, CSVData, ColumnMapping, ImportOptions, ImportResult } from '../types/inventory';

// ============================================================================
// OPTIONAL DEPENDENCIES
// ============================================================================

let DocumentPicker: any = null;
let FileSystem: any = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  DocumentPicker = require('expo-document-picker');
} catch {
  // expo-document-picker not installed
}

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  FileSystem = require('expo-file-system');
} catch {
  // expo-file-system not installed
}

// ============================================================================
// FILE SELECTION
// ============================================================================

/** Maximum CSV file size: 5 MB */
const MAX_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Open a file picker for CSV files and return the selected file's URI.
 *
 * Returns null if DocumentPicker is unavailable, the user cancels, or
 * the file exceeds 5 MB.
 */
export async function selectCSVFile(): Promise<string | null> {
  if (!DocumentPicker) return null;

  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['text/csv', 'text/plain', '.csv'],
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    const asset = result.assets[0];

    // Check size if available
    if (asset.size !== undefined && asset.size > MAX_FILE_SIZE) {
      throw new Error('File is too large. Maximum size is 5 MB.');
    }

    return asset.uri ?? null;
  } catch (err) {
    if (err instanceof Error && err.message.includes('too large')) throw err;
    console.error('[IMPORT] selectCSVFile error:', err);
    return null;
  }
}

// ============================================================================
// CSV PARSING
// ============================================================================

/**
 * Read and parse a CSV file into structured data.
 *
 * @param fileUri - URI returned by selectCSVFile
 * @returns Parsed CSV data with headers and rows
 */
export async function parseCSVFile(fileUri: string): Promise<CSVData> {
  if (!FileSystem) {
    throw new Error('File system is not available on this platform.');
  }

  const content: string = await FileSystem.readAsStringAsync(fileUri, {
    encoding: 'utf8',
  });

  const lines = content
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    throw new Error('CSV file is empty.');
  }

  // Parse headers
  const headers = parseCSVLine(lines[0]);

  // Parse rows
  const rows = lines.slice(1).map((line, idx) => {
    const values = parseCSVLine(line);
    const data: Record<string, string> = {};
    headers.forEach((header, i) => {
      data[header] = values[i] ?? '';
    });
    return { rowNumber: idx + 2, data };
  });

  return { headers, rows };
}

/** Naive CSV line parser. Handles comma-separated values without embedded commas. */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

// ============================================================================
// COLUMN MAPPING
// ============================================================================

/** Alias table: normalized header string → product field name */
const ALIAS_MAP: Record<string, string> = {
  // product_name
  product: 'product_name',
  productname: 'product_name',
  name: 'product_name',
  item: 'product_name',
  // sku
  sku: 'sku',
  code: 'sku',
  productcode: 'sku',
  itemcode: 'sku',
  // barcode
  barcode: 'barcode',
  upc: 'barcode',
  ean: 'barcode',
  barcodenumber: 'barcode',
  // category
  category: 'category_name',
  categoryname: 'category_name',
  dept: 'category_name',
  department: 'category_name',
  // selling_price
  price: 'selling_price',
  sellingprice: 'selling_price',
  retail: 'selling_price',
  saleprice: 'selling_price',
  // buying_price
  cost: 'buying_price',
  buyingprice: 'buying_price',
  costprice: 'buying_price',
  purchase: 'buying_price',
  // quantity
  qty: 'quantity',
  quantity: 'quantity',
  stock: 'quantity',
  onhand: 'quantity',
  // currency
  currency: 'currency',
  curr: 'currency',
  // minimum_stock_level
  minimum: 'minimum_stock_level',
  minstock: 'minimum_stock_level',
  minlevel: 'minimum_stock_level',
  reorder: 'minimum_stock_level',
  // unit_of_measure
  unit: 'unit_of_measure',
  unitofmeasure: 'unit_of_measure',
  uom: 'unit_of_measure',
  // expiry_date
  expiry: 'expiry_date',
  expirydate: 'expiry_date',
  expdate: 'expiry_date',
  bestbefore: 'expiry_date',
  // description
  description: 'description',
  desc: 'description',
  notes: 'description',
};

/**
 * Auto-map CSV column headers to product field names.
 *
 * @param headers - CSV header strings
 * @returns Mapping of CSV column → product field
 */
export function autoMapColumns(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {};
  for (const header of headers) {
    const normalized = header.toLowerCase().replace(/[\s_-]/g, '');
    const field = ALIAS_MAP[normalized];
    if (field) {
      mapping[header] = field;
    }
  }
  return mapping;
}

// ============================================================================
// ROW VALIDATION
// ============================================================================

/**
 * Validate a single CSV row against the product schema.
 *
 * @param row     - Key-value record from the CSV row
 * @param mapping - Column → field mapping
 */
export function validateCSVRow(
  row: Record<string, string>,
  mapping: ColumnMapping
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Helper: get a field's value via the mapping
  const get = (field: string): string | undefined => {
    const csvCol = Object.keys(mapping).find((k) => mapping[k] === field);
    return csvCol !== undefined ? (row[csvCol] ?? '').trim() : undefined;
  };

  // Required fields
  const productName = get('product_name');
  if (!productName) errors.push('product_name is required');

  const buyingPrice = get('buying_price');
  if (!buyingPrice) {
    errors.push('buying_price is required');
  } else if (isNaN(parseFloat(buyingPrice)) || parseFloat(buyingPrice) < 0) {
    errors.push('buying_price must be a non-negative number');
  }

  const sellingPrice = get('selling_price');
  if (!sellingPrice) {
    errors.push('selling_price is required');
  } else if (isNaN(parseFloat(sellingPrice)) || parseFloat(sellingPrice) < 0) {
    errors.push('selling_price must be a non-negative number');
  }

  const currency = get('currency');
  if (!currency) {
    errors.push('currency is required');
  } else if (!['USD', 'ZWG'].includes(currency.toUpperCase())) {
    errors.push(`currency must be USD or ZWG (got "${currency}")`);
  }

  const quantity = get('quantity');
  if (!quantity) {
    errors.push('quantity is required');
  } else if (isNaN(parseFloat(quantity)) || parseFloat(quantity) < 0) {
    errors.push('quantity must be a non-negative number');
  }

  // Warnings
  const buying = parseFloat(buyingPrice ?? '0');
  const selling = parseFloat(sellingPrice ?? '0');
  if (!isNaN(buying) && !isNaN(selling) && errors.length === 0 && selling < buying) {
    warnings.push('Selling price is lower than buying price');
  }

  return { isValid: errors.length === 0, errors, warnings };
}

// ============================================================================
// SAMPLE CSV
// ============================================================================

/**
 * Generate a sample CSV string with headers and two example rows.
 */
export function generateSampleCSV(): string {
  const headers = [
    'product_name',
    'sku',
    'barcode',
    'category_name',
    'selling_price',
    'buying_price',
    'quantity',
    'currency',
    'minimum_stock_level',
    'unit_of_measure',
    'expiry_date',
    'description',
  ].join(',');

  const row1 = [
    'Mazoe Orange 2L',
    'MAZ-001',
    '6001234567890',
    'Beverages',
    '2.50',
    '1.80',
    '48',
    'USD',
    '10',
    'bottles',
    '2025-12-31',
    'Orange flavoured drink',
  ].join(',');

  const row2 = [
    'Sugar 2kg',
    'SUG-002',
    '6009876543210',
    'Groceries',
    '3.00',
    '2.40',
    '30',
    'USD',
    '5',
    'kg',
    '',
    '',
  ].join(',');

  return [headers, row1, row2].join('\n');
}

// ============================================================================
// BULK IMPORT
// ============================================================================

/**
 * Import products from parsed CSV data.
 *
 * For each row:
 * 1. Validate the row
 * 2. Skip if invalid (unless skipWarnings is set, in which case warnings are allowed)
 * 3. Resolve/create category if category_name is provided
 * 4. Call productService.createProduct
 *
 * @param businessId - Business scope
 * @param userId     - User performing the import
 * @param rows       - Parsed CSV rows
 * @param mapping    - Column → field mapping
 * @param options    - Import options
 * @param onProgress - Optional callback receiving (currentRow, totalRows)
 * @returns ImportResult with counts
 */
export async function importProducts(
  businessId: string,
  userId: string,
  rows: CSVData['rows'],
  mapping: ColumnMapping,
  options: ImportOptions,
  onProgress?: (current: number, total: number) => void
): Promise<ImportResult> {
  const result: ImportResult = {
    totalRows: rows.length,
    imported: 0,
    skipped: 0,
    errors: [],
  };

  const get = (row: Record<string, string>, field: string): string => {
    const csvCol = Object.keys(mapping).find((k) => mapping[k] === field);
    return csvCol !== undefined ? (row[csvCol] ?? '').trim() : '';
  };

  for (let i = 0; i < rows.length; i++) {
    const { rowNumber, data } = rows[i];
    onProgress?.(i + 1, rows.length);

    const validation = validateCSVRow(data, mapping);

    // Skip rows with hard errors
    if (!validation.isValid) {
      result.skipped++;
      result.errors.push({ row: rowNumber, error: validation.errors.join('; ') });
      continue;
    }

    // Skip rows with warnings unless skipWarnings is enabled
    if (validation.warnings.length > 0 && !options.skipWarnings) {
      result.skipped++;
      result.errors.push({ row: rowNumber, error: `Warning: ${validation.warnings.join('; ')}` });
      continue;
    }

    try {
      // Resolve category
      let categoryId: string | undefined;
      const categoryName = get(data, 'category_name');
      if (categoryName && options.autoCreateCategories) {
        categoryId = await categoryService.resolveOrCreateCategory(businessId, categoryName);
      }

      const currency = (get(data, 'currency').toUpperCase() as 'USD' | 'ZWG') || 'USD';
      const minLevel = parseFloat(get(data, 'minimum_stock_level')) || 0;

      const formData: ProductFormData = {
        product_name: get(data, 'product_name'),
        sku: get(data, 'sku') || undefined,
        barcode: get(data, 'barcode') || undefined,
        category_id: categoryId,
        buying_price: parseFloat(get(data, 'buying_price')),
        selling_price: parseFloat(get(data, 'selling_price')),
        currency,
        quantity: parseFloat(get(data, 'quantity')) || 0,
        minimum_stock_level: minLevel,
        unit_of_measure: get(data, 'unit_of_measure') || 'units',
        expiry_date: get(data, 'expiry_date') || undefined,
        description: get(data, 'description') || undefined,
      };

      await productService.createProduct(businessId, userId, formData);
      result.imported++;
    } catch (err) {
      result.skipped++;
      result.errors.push({
        row: rowNumber,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }

  return result;
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  selectCSVFile,
  parseCSVFile,
  autoMapColumns,
  validateCSVRow,
  generateSampleCSV,
  importProducts,
};
