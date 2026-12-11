/**
 * Product Service Tests
 *
 * Phase 4 — Pure logic tests for productService and currency utilities.
 * No database mocking required — tests only exercise functions that
 * contain no I/O.
 */

import { describe, test, expect } from '@jest/globals';
import { validateProductData, generateSKU } from '../productService';
import { toMinorUnits, toMajorUnits, calculateProfitMargin } from '../../utils/currency';

// ============================================================================
// generateSKU (1 test)
// ============================================================================

describe('generateSKU', () => {
  test('returns a non-empty string', () => {
    const sku = generateSKU();
    expect(typeof sku).toBe('string');
    expect(sku.length).toBeGreaterThan(0);
  });
});

// ============================================================================
// validateProductData (5 tests)
// ============================================================================

describe('validateProductData', () => {
  const validBase = {
    product_name: 'Test Product',
    buying_price: 10,
    selling_price: 15,
    currency: 'USD' as const,
    quantity: 50,
    minimum_stock_level: 10,
    unit_of_measure: 'units',
  };

  test('returns isValid true for all required fields present', () => {
    const result = validateProductData(validBase);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('returns error when product_name is empty', () => {
    const result = validateProductData({ ...validBase, product_name: '' });
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => /product name/i.test(e))).toBe(true);
  });

  test('returns error when buying_price is negative', () => {
    const result = validateProductData({ ...validBase, buying_price: -5 });
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => /buying/i.test(e))).toBe(true);
  });

  test('returns error when selling_price is negative', () => {
    const result = validateProductData({ ...validBase, selling_price: -1 });
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => /selling/i.test(e))).toBe(true);
  });

  test('returns error when unit_of_measure is empty', () => {
    const result = validateProductData({ ...validBase, unit_of_measure: '' });
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => /unit/i.test(e))).toBe(true);
  });
});

// ============================================================================
// toMinorUnits / toMajorUnits roundtrip (1 test)
// ============================================================================

describe('Currency conversion roundtrip', () => {
  test('toMajorUnits(toMinorUnits(x)) === x for typical values', () => {
    const values = [0, 1.5, 12.5, 99.99, 100, 1000.01];
    for (const v of values) {
      const roundtrip = toMajorUnits(toMinorUnits(v));
      expect(roundtrip).toBeCloseTo(v, 2);
    }
  });
});

// ============================================================================
// calculateProfitMargin edge cases (1 test)
// ============================================================================

describe('calculateProfitMargin edge cases', () => {
  test('returns { percentage: 0, amount: 0 } when selling price is 0', () => {
    const result = calculateProfitMargin(10, 0);
    expect(result.percentage).toBe(0);
    expect(result.amount).toBe(0);
  });
});
