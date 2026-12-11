/**
 * Currency utilities for TuckPro
 *
 * Amounts are stored in the database as integer minor units (cents).
 * Display and input use decimal major units.
 *
 * Example: $12.99 USD is stored as 1299 (integer minor units).
 */

// ============================================================================
// UNIT CONVERSION
// ============================================================================

/**
 * Convert a decimal major-unit amount to integer minor units.
 *
 * @param amount - Decimal amount, e.g. 12.99
 * @returns Integer minor units, e.g. 1299
 */
export function toMinorUnits(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Convert integer minor units back to decimal major units.
 *
 * @param amount - Integer minor units, e.g. 1299
 * @returns Decimal major units, e.g. 12.99
 */
export function toMajorUnits(amount: number): number {
  return amount / 100;
}

// ============================================================================
// FORMATTING
// ============================================================================

/**
 * Format an integer minor-unit amount as a human-readable currency string.
 *
 * @param minorUnits - Amount in minor units (cents), e.g. 1299
 * @param currency   - Currency code: 'USD' or 'ZWG'
 * @returns Formatted string, e.g. "$12.99 USD"
 */
export function formatCurrency(minorUnits: number, currency: 'USD' | 'ZWG'): string {
  const major = toMajorUnits(minorUnits);
  const symbol = '$';
  return `${symbol}${major.toFixed(2)} ${currency}`;
}

// ============================================================================
// PROFIT MARGIN
// ============================================================================

/**
 * Calculate profit margin from decimal major-unit prices.
 *
 * @param buyingPriceMajor  - Cost per unit in major units
 * @param sellingPriceMajor - Sale price per unit in major units
 * @returns Object with percentage (rounded to 2 dp) and amount (rounded to 2 dp)
 */
export function calculateProfitMargin(
  buyingPriceMajor: number,
  sellingPriceMajor: number
): { percentage: number; amount: number } {
  if (sellingPriceMajor === 0) return { percentage: 0, amount: 0 };
  const amount = sellingPriceMajor - buyingPriceMajor;
  const percentage = (amount / sellingPriceMajor) * 100;
  return {
    percentage: Math.round(percentage * 100) / 100,
    amount: Math.round(amount * 100) / 100,
  };
}
