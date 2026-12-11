/**
 * Stock Service Tests
 *
 * Phase 4 — Pure logic tests for stock service validation and type mapping.
 * Tests extract the validation rules and mapping tables that live in
 * stockService.ts, without making any database calls.
 */

import { describe, test, expect } from '@jest/globals';

// ============================================================================
// REPLICATED PURE LOGIC (mirrors stockService.ts without DB imports)
// ============================================================================

type AdjustmentType = 'correction' | 'damage' | 'expired' | 'missing' | 'return';
type MovementType = 'manual_adjustment' | 'damaged' | 'expired' | 'customer_return';

const ADJUSTMENT_TYPE_MAP: Record<AdjustmentType, MovementType> = {
  correction: 'manual_adjustment',
  damage: 'damaged',
  expired: 'expired',
  missing: 'manual_adjustment',
  return: 'customer_return',
};

function validateAdjustReason(reason: string | undefined): void {
  if (!reason || reason.trim().length < 10) {
    throw new Error('Adjustment reason must be at least 10 characters.');
  }
}

function validateNewQuantity(newQuantity: number): void {
  if (newQuantity < 0) {
    throw new Error('New quantity cannot be negative.');
  }
}

function calculateReceiveNewQuantity(currentQty: number, receivedQty: number): number {
  return currentQty + receivedQty;
}

function calculateAdjustChange(currentQty: number, newQty: number): number {
  return newQty - currentQty;
}

// ============================================================================
// TESTS
// ============================================================================

describe('Stock Service — Reason Validation', () => {
  test('throws when reason is undefined', () => {
    expect(() => validateAdjustReason(undefined)).toThrow(
      'Adjustment reason must be at least 10 characters.'
    );
  });

  test('throws when reason is fewer than 10 characters', () => {
    expect(() => validateAdjustReason('short')).toThrow(
      'Adjustment reason must be at least 10 characters.'
    );
  });

  test('throws when reason is empty string', () => {
    expect(() => validateAdjustReason('')).toThrow();
  });

  test('does not throw when reason is exactly 10 characters', () => {
    expect(() => validateAdjustReason('1234567890')).not.toThrow();
  });
});

describe('Stock Service — Quantity Validation', () => {
  test('throws when new_quantity is negative', () => {
    expect(() => validateNewQuantity(-1)).toThrow('New quantity cannot be negative.');
  });

  test('does not throw when new_quantity is 0', () => {
    expect(() => validateNewQuantity(0)).not.toThrow();
  });

  test('does not throw when new_quantity is positive', () => {
    expect(() => validateNewQuantity(100)).not.toThrow();
  });
});

describe('Stock Service — Quantity Calculations', () => {
  test('receiveStock correctly calculates new quantity', () => {
    expect(calculateReceiveNewQuantity(50, 20)).toBe(70);
    expect(calculateReceiveNewQuantity(0, 100)).toBe(100);
  });

  test('adjustStock correctly calculates quantity change', () => {
    expect(calculateAdjustChange(50, 48)).toBe(-2);
    expect(calculateAdjustChange(10, 20)).toBe(10);
    expect(calculateAdjustChange(5, 5)).toBe(0);
  });
});

describe('Stock Service — Adjustment Type Mapping', () => {
  test('maps "damage" to "damaged"', () => {
    expect(ADJUSTMENT_TYPE_MAP['damage']).toBe('damaged');
  });

  test('maps "correction" to "manual_adjustment"', () => {
    expect(ADJUSTMENT_TYPE_MAP['correction']).toBe('manual_adjustment');
  });

  test('maps "expired" to "expired"', () => {
    expect(ADJUSTMENT_TYPE_MAP['expired']).toBe('expired');
  });

  test('maps "missing" to "manual_adjustment"', () => {
    expect(ADJUSTMENT_TYPE_MAP['missing']).toBe('manual_adjustment');
  });

  test('maps "return" to "customer_return"', () => {
    expect(ADJUSTMENT_TYPE_MAP['return']).toBe('customer_return');
  });
});
