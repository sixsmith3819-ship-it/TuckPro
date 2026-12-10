/**
 * Authentication Queries
 * 
 * Database query functions for user and business operations.
 * Provides typed queries using Drizzle ORM for auth workflows.
 */

import { 
  getDatabase, 
  getRawDatabase 
} from '../index';
import { 
  users, 
  businesses, 
  user_permissions 
} from '../schema';
import { eq, and, or } from 'drizzle-orm';
import { v4 as uuid } from 'uuid';

// ============================================================================
// USER QUERIES
// ============================================================================

/**
 * Get user by username within a business
 * 
 * @param username - User's username
 * @param businessId - Business ID to scope query
 * @returns User record or null if not found
 */
export async function getUserByUsername(
  username: string,
  businessId: string
): Promise<typeof users.$inferSelect | null> {
  try {
    const db = getDatabase();
    const result = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.username, username),
          eq(users.business_id, businessId)
        )
      )
      .limit(1);
    
    return result[0] || null;
  } catch (error) {
    console.error('[AUTH.QUERIES] Error fetching user by username:', error);
    throw error;
  }
}

/**
 * Get user by phone number within a business
 * 
 * @param phone - User's phone number
 * @param businessId - Business ID to scope query
 * @returns User record or null if not found
 */
export async function getUserByPhone(
  phone: string,
  businessId: string
): Promise<typeof users.$inferSelect | null> {
  try {
    const db = getDatabase();
    const result = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.phone_number, phone),
          eq(users.business_id, businessId)
        )
      )
      .limit(1);
    
    return result[0] || null;
  } catch (error) {
    console.error('[AUTH.QUERIES] Error fetching user by phone:', error);
    throw error;
  }
}

/**
 * Get user by ID
 * 
 * @param userId - User ID
 * @returns User record or null if not found
 */
export async function getUserById(
  userId: string
): Promise<typeof users.$inferSelect | null> {
  try {
    const db = getDatabase();
    const result = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    return result[0] || null;
  } catch (error) {
    console.error('[AUTH.QUERIES] Error fetching user by ID:', error);
    throw error;
  }
}

/**
 * Create a new user
 * 
 * @param userData - User data to create
 * @returns Created user record
 */
export async function createUser(userData: {
  business_id: string;
  full_name: string;
  username: string;
  phone_number?: string;
  password_hash: string;
  role?: 'owner' | 'employee';
  is_active?: boolean;
}): Promise<typeof users.$inferSelect> {
  try {
    const db = getDatabase();
    
    const newUser = {
      id: uuid(),
      full_name: userData.full_name,
      username: userData.username,
      phone_number: userData.phone_number,
      password_hash: userData.password_hash,
      business_id: userData.business_id,
      role: userData.role || 'employee',
      is_active: userData.is_active !== false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const result = await db
      .insert(users)
      .values(newUser)
      .returning();
    
    return result[0];
  } catch (error) {
    console.error('[AUTH.QUERIES] Error creating user:', error);
    throw error;
  }
}

// ============================================================================
// BUSINESS QUERIES
// ============================================================================

/**
 * Create a new business
 * 
 * @param businessData - Business data to create
 * @returns Created business record
 */
export async function createBusiness(businessData: {
  business_name: string;
  phone_number?: string;
  email?: string;
  country?: string;
  city?: string;
  street_address?: string;
}): Promise<typeof businesses.$inferSelect> {
  try {
    const db = getDatabase();
    
    const newBusiness = {
      id: uuid(),
      business_name: businessData.business_name,
      phone_number: businessData.phone_number,
      email: businessData.email,
      country: businessData.country || 'Zimbabwe',
      city: businessData.city,
      street_address: businessData.street_address,
      is_deleted: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const result = await db
      .insert(businesses)
      .values(newBusiness)
      .returning();
    
    return result[0];
  } catch (error) {
    console.error('[AUTH.QUERIES] Error creating business:', error);
    throw error;
  }
}

/**
 * Get business by ID
 * 
 * @param businessId - Business ID
 * @returns Business record or null if not found
 */
export async function getBusinessById(
  businessId: string
): Promise<typeof businesses.$inferSelect | null> {
  try {
    const db = getDatabase();
    const result = await db
      .select()
      .from(businesses)
      .where(eq(businesses.id, businessId))
      .limit(1);
    
    return result[0] || null;
  } catch (error) {
    console.error('[AUTH.QUERIES] Error fetching business by ID:', error);
    throw error;
  }
}

/**
 * Get business by name
 * 
 * @param businessName - Business name
 * @returns Business record or null if not found
 */
export async function getBusinessByName(
  businessName: string
): Promise<typeof businesses.$inferSelect | null> {
  try {
    const db = getDatabase();
    const result = await db
      .select()
      .from(businesses)
      .where(eq(businesses.business_name, businessName))
      .limit(1);
    
    return result[0] || null;
  } catch (error) {
    console.error('[AUTH.QUERIES] Error fetching business by name:', error);
    throw error;
  }
}

// ============================================================================
// PERMISSION QUERIES
// ============================================================================

/**
 * Get all permissions for a user
 * 
 * @param userId - User ID
 * @returns Set of granted permission keys
 */
export async function getUserPermissions(
  userId: string
): Promise<Set<string>> {
  try {
    const db = getDatabase();
    const perms = await db
      .select()
      .from(user_permissions)
      .where(
        and(
          eq(user_permissions.user_id, userId),
          eq(user_permissions.is_granted, true)
        )
      );
    
    return new Set(perms.map(p => p.permission_key));
  } catch (error) {
    console.error('[AUTH.QUERIES] Error fetching user permissions:', error);
    throw error;
  }
}

/**
 * Create permissions for a user
 * 
 * @param userId - User ID
 * @param grantedByUserId - ID of user granting permissions
 * @param permissions - Array of permission keys to grant
 * @returns Created permission records
 */
export async function createUserPermissions(
  userId: string,
  grantedByUserId: string,
  permissions: Array<{ key: string; name: string }>
): Promise<typeof user_permissions.$inferSelect[]> {
  try {
    const db = getDatabase();
    
    const permRecords = permissions.map(perm => ({
      id: uuid(),
      user_id: userId,
      permission_key: perm.key,
      permission_name: perm.name,
      is_granted: true,
      granted_by_user_id: grantedByUserId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    const result = await db
      .insert(user_permissions)
      .values(permRecords)
      .returning();
    
    return result;
  } catch (error) {
    console.error('[AUTH.QUERIES] Error creating user permissions:', error);
    throw error;
  }
}

/**
 * Check if user has a specific permission
 * 
 * @param userId - User ID
 * @param permissionKey - Permission key to check
 * @returns true if user has permission
 */
export async function userHasPermission(
  userId: string,
  permissionKey: string
): Promise<boolean> {
  try {
    const permissions = await getUserPermissions(userId);
    return permissions.has(permissionKey);
  } catch (error) {
    console.error('[AUTH.QUERIES] Error checking permission:', error);
    return false;
  }
}

// ============================================================================
// EXPORT QUERIES
// ============================================================================

export default {
  getUserByUsername,
  getUserByPhone,
  getUserById,
  createUser,
  createBusiness,
  getBusinessById,
  getBusinessByName,
  getUserPermissions,
  createUserPermissions,
  userHasPermission,
};
