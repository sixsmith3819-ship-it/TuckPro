/**
 * Barcode Service
 *
 * Phase 4 — Wave 4: Inventory Management
 *
 * Helpers for barcode scanning, format validation, camera permission
 * requests, and product lookups by barcode.
 */

import { getDatabase } from '../database';
import * as invQ from '../database/queries/inventory.queries';
import type { Product } from '../database/types';

// ============================================================================
// OPTIONAL EXPO-CAMERA IMPORT
// ============================================================================

// expo-camera may not be installed in all environments.
let Camera: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Camera = require('expo-camera');
} catch {
  // expo-camera not installed — camera features silently disabled.
}

// ============================================================================
// PRODUCT LOOKUP
// ============================================================================

/**
 * Search for a product by barcode within a business.
 *
 * @param businessId - Business scope
 * @param barcode    - Barcode string to search
 * @returns Matching product or null
 */
export async function searchProductByBarcode(
  businessId: string,
  barcode: string
): Promise<Product | null> {
  const db = getDatabase();
  return invQ.getProductByBarcode(db, businessId, barcode);
}

// ============================================================================
// FORMAT VALIDATION
// ============================================================================

/**
 * Validate that a barcode string is non-empty and usable.
 *
 * @param data - Barcode string
 * @returns true if the barcode is a non-empty string
 */
export function validateBarcodeFormat(data: string): boolean {
  return typeof data === 'string' && data.trim().length > 0;
}

// ============================================================================
// CAMERA PERMISSION
// ============================================================================

/**
 * Request camera permission for barcode scanning.
 *
 * Returns false immediately when expo-camera is not installed.
 */
export async function requestCameraPermission(): Promise<boolean> {
  if (!Camera) return false;

  try {
    const { status } = await Camera.requestCameraPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  searchProductByBarcode,
  validateBarcodeFormat,
  requestCameraPermission,
};
