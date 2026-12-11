/**
 * Audit Service
 * 
 * TASK-001: Audit Logging for Authentication Events
 * 
 * Logs all authentication and authorization events for compliance and debugging.
 * Records are immutable once written to audit_logs table.
 */

import { v4 as uuid } from 'uuid';
import { getDatabase } from '../database';
import { audit_logs } from '../database/schema';

// ============================================================================
// TYPES
// ============================================================================

export type AuthEventType = 
  | 'login_success' 
  | 'login_failed' 
  | 'logout' 
  | 'user_created'
  | 'password_changed'
  | 'permission_denied';

// ============================================================================
// AUDIT LOGGING
// ============================================================================

/**
 * Log an authentication event
 * 
 * Records login attempts, logouts, and account creation.
 * All events are timestamped and immutable.
 * 
 * @param event - Type of auth event
 * @param userId - User ID performing action
 * @param businessId - Business ID context
 * @param details - Additional event details
 */
export async function logAuthEvent(
  event: AuthEventType,
  userId: string,
  businessId: string,
  details?: Record<string, any>
): Promise<void> {
  try {
    const db = getDatabase();
    
    let actionType: 'create' | 'update' | 'delete';
    let tableName = 'auth_events';
    let description = '';

    // Map auth events to action types
    switch (event) {
      case 'login_success':
        actionType = 'update';
        description = 'Successful login';
        break;
      case 'login_failed':
        actionType = 'update';
        description = 'Failed login attempt';
        break;
      case 'logout':
        actionType = 'update';
        description = 'User logout';
        break;
      case 'user_created':
        actionType = 'create';
        description = 'New user account created';
        break;
      case 'password_changed':
        actionType = 'update';
        description = 'User password changed';
        break;
      case 'permission_denied':
        actionType = 'update';
        description = 'Permission denied for operation';
        break;
      default:
        actionType = 'update';
        description = event;
    }

    const auditRecord = {
      id: uuid(),
      business_id: businessId,
      user_id: userId,
      table_name: tableName,
      record_id: userId,
      action_type: actionType,
      old_values: null,
      new_values: details ? JSON.stringify(details) : null,
      change_description: description,
      ip_address: null,
      created_at: new Date().toISOString(),
    };

    await db.insert(audit_logs).values(auditRecord);
    
    console.log(`[AUDIT] ${description} - User: ${userId}, Business: ${businessId}`);
  } catch (error) {
    // Audit logging failures should not crash the app
    console.error('[AUDIT] Failed to log auth event:', error);
  }
}

/**
 * Log permission denied event
 * 
 * Records attempts to perform unauthorized operations.
 * 
 * @param userId - User attempting action
 * @param businessId - Business ID context
 * @param permission - Permission key that was denied
 * @param resource - Resource being accessed
 */
export async function logPermissionDenied(
  userId: string,
  businessId: string,
  permission: string,
  resource?: string
): Promise<void> {
  try {
    const details = {
      permission,
      resource,
      timestamp: new Date().toISOString(),
    };

    await logAuthEvent('permission_denied', userId, businessId, details);
  } catch (error) {
    console.error('[AUDIT] Failed to log permission denied:', error);
  }
}

/**
 * Log password change event
 * 
 * @param userId - User who changed password
 * @param businessId - Business ID context
 */
export async function logPasswordChanged(
  userId: string,
  businessId: string
): Promise<void> {
  try {
    await logAuthEvent(
      'password_changed',
      userId,
      businessId,
      { timestamp: new Date().toISOString() }
    );
  } catch (error) {
    console.error('[AUDIT] Failed to log password change:', error);
  }
}

/**
 * Get audit logs for a user
 * 
 * @param userId - User ID
 * @param businessId - Business ID
 * @param limit - Maximum records to return (default: 100)
 * @returns Audit log records
 */
export async function getUserAuditLogs(
  userId: string,
  businessId: string,
  limit: number = 100
): Promise<typeof audit_logs.$inferSelect[]> {
  try {
    const db = getDatabase();
    
    const logs = await db
      .select()
      .from(audit_logs)
      .where((t) => 
        t.user_id === userId && t.business_id === businessId
      )
      .orderBy((t) => t.created_at)
      .limit(limit);
    
    return logs;
  } catch (error) {
    console.error('[AUDIT] Failed to fetch user audit logs:', error);
    return [];
  }
}

/**
 * Get recent authentication events for a business
 * 
 * @param businessId - Business ID
 * @param hours - Look back this many hours (default: 24)
 * @returns Recent auth events
 */
export async function getRecentAuthEvents(
  businessId: string,
  hours: number = 24
): Promise<typeof audit_logs.$inferSelect[]> {
  try {
    const db = getDatabase();
    const sinceTime = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
    
    const logs = await db
      .select()
      .from(audit_logs)
      .where((t) => 
        t.business_id === businessId && t.created_at > sinceTime
      )
      .orderBy((t) => t.created_at)
      .limit(500);
    
    return logs;
  } catch (error) {
    console.error('[AUDIT] Failed to fetch recent auth events:', error);
    return [];
  }
}

// ============================================================================
// INVENTORY AUDIT LOGGING
// ============================================================================

/**
 * Log an inventory operation to the audit_logs table.
 *
 * Covers product create/update/delete and stock receiving/adjustment events.
 * Maps the extended `actionType` values ('stock_receive', 'stock_adjust') to
 * the 'update' action_type stored in the database.
 *
 * Never throws — failures are logged to console only so the caller's
 * transaction is not disrupted.
 *
 * @param params.businessId  - Business context
 * @param params.userId      - User performing the action
 * @param params.actionType  - Logical action type
 * @param params.tableName   - Table affected (e.g. 'products', 'stock_movements')
 * @param params.recordId    - Primary key of the affected row
 * @param params.oldValues   - Snapshot before the change (optional)
 * @param params.newValues   - Snapshot after the change (optional)
 * @param params.description - Human-readable description (optional)
 */
export async function createInventoryAuditLog(params: {
  businessId: string;
  userId: string;
  actionType: 'create' | 'update' | 'delete' | 'stock_receive' | 'stock_adjust';
  tableName: string;
  recordId: string;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  description?: string;
}): Promise<void> {
  try {
    const db = getDatabase();

    // Map extended action types to the enum accepted by audit_logs
    let dbActionType: 'create' | 'update' | 'delete';
    switch (params.actionType) {
      case 'create':
        dbActionType = 'create';
        break;
      case 'delete':
        dbActionType = 'delete';
        break;
      case 'update':
      case 'stock_receive':
      case 'stock_adjust':
      default:
        dbActionType = 'update';
    }

    const auditRecord = {
      id: uuid(),
      business_id: params.businessId,
      user_id: params.userId,
      table_name: params.tableName,
      record_id: params.recordId,
      action_type: dbActionType,
      old_values: params.oldValues ? JSON.stringify(params.oldValues) : null,
      new_values: params.newValues ? JSON.stringify(params.newValues) : null,
      change_description: params.description ?? null,
      ip_address: null,
      created_at: new Date().toISOString(),
    };

    await db.insert(audit_logs).values(auditRecord);

    console.log(
      `[AUDIT] ${params.actionType} on ${params.tableName} (${params.recordId}) — User: ${params.userId}`
    );
  } catch (error) {
    console.error('[AUDIT] Failed to log inventory event:', error);
  }
}

// ============================================================================
// EXPORT AUDIT SERVICE
// ============================================================================

export default {
  logAuthEvent,
  logPermissionDenied,
  logPasswordChanged,
  getUserAuditLogs,
  getRecentAuthEvents,
  createInventoryAuditLog,
};
