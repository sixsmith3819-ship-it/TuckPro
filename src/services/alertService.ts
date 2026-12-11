/**
 * Alert Service
 *
 * Phase 4 — Wave 2: Inventory Management
 *
 * Checks low-stock / out-of-stock conditions and schedules push
 * notifications via expo-notifications (gracefully disabled when that
 * package is not installed).
 */

import * as invQ from '../database/queries/inventory.queries';
import { getDatabase } from '../database';
import type { LowStockAlert } from '../types/inventory';

// ============================================================================
// OPTIONAL EXPO-NOTIFICATIONS IMPORT
// ============================================================================

// expo-notifications may not be installed in all environments.
// We use a runtime require so the module can be absent without a build error.
let Notifications: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Notifications = require('expo-notifications');
} catch {
  // expo-notifications not installed — notifications silently disabled.
}

// ============================================================================
// LOW-STOCK ALERT CHECK
// ============================================================================

/**
 * Build LowStockAlert objects for all products that are below their
 * minimum stock level or completely out of stock.
 *
 * Severity rules:
 *   - quantity === 0           → 'critical'
 *   - quantity < minimum * 0.5 → 'high'
 *   - otherwise                → 'medium'
 *
 * Result is sorted: critical first, then high, then medium.
 *
 * @param businessId - Business scope
 */
export async function checkLowStockAlerts(
  businessId: string
): Promise<LowStockAlert[]> {
  const db = getDatabase();

  const [lowStockProducts, outOfStockProducts] = await Promise.all([
    invQ.getLowStockProducts(db, businessId),
    invQ.getOutOfStockProducts(db, businessId),
  ]);

  const severityOrder = { critical: 0, high: 1, medium: 2 } as const;

  const toAlert = (product: invQ.Product): LowStockAlert => {
    const qty = product.quantity;
    const min = product.minimum_stock_level;

    let severity: LowStockAlert['severity'];
    if (qty === 0) {
      severity = 'critical';
    } else if (qty < min * 0.5) {
      severity = 'high';
    } else {
      severity = 'medium';
    }

    const suggestedRestock = min > 0 ? Math.round(min * 2) : 10;

    return {
      productId: product.id,
      productName: product.product_name,
      currentQuantity: qty,
      minimumLevel: min,
      unit: product.unit_of_measure,
      severity,
      suggestedRestock,
    };
  };

  // Combine; out-of-stock products from getLowStockProducts don't overlap
  // (getLowStockProducts only returns quantity > 0), so union is clean.
  const allAlerts = [
    ...outOfStockProducts.map(toAlert),
    ...lowStockProducts.map(toAlert),
  ];

  allAlerts.sort(
    (a, b) => severityOrder[a.severity] - severityOrder[b.severity]
  );

  return allAlerts;
}

// ============================================================================
// NOTIFICATION HELPERS
// ============================================================================

/**
 * Request permission to display push notifications.
 *
 * Returns false immediately when expo-notifications is not installed.
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  if (!Notifications) return false;

  try {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

/**
 * Schedule an immediate local notification for a low-stock alert.
 *
 * Does nothing when expo-notifications is not installed.
 *
 * @param alert - The alert to notify about
 */
export async function scheduleImmediateNotification(
  alert: LowStockAlert
): Promise<void> {
  if (!Notifications) return;

  try {
    const title =
      alert.severity === 'critical' ? '⚠️ Out of Stock' : '⚠️ Low Stock Alert';

    const body =
      `${alert.productName}: ${alert.currentQuantity} ${alert.unit} remaining ` +
      `(minimum: ${alert.minimumLevel})`;

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { productId: alert.productId, screen: 'LowStockAlerts' },
      },
      trigger: null, // immediate
    });
  } catch (error) {
    console.error('[ALERT] Failed to schedule notification:', error);
  }
}

/**
 * Cancel all pending inventory notifications.
 *
 * Does nothing when expo-notifications is not installed.
 */
export async function cancelAllInventoryNotifications(): Promise<void> {
  if (!Notifications) return;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('[ALERT] Failed to cancel notifications:', error);
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  checkLowStockAlerts,
  requestNotificationPermissions,
  scheduleImmediateNotification,
  cancelAllInventoryNotifications,
};
