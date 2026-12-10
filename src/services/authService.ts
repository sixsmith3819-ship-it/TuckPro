/**
 * Authentication Service
 * 
 * TASK-001: Core Authentication Service
 * 
 * Implements owner registration, user login, password hashing, and session management.
 * Uses bcryptjs for secure password hashing with 10 salt rounds.
 * All authentication events are logged via auditService.
 */

import * as bcrypt from 'bcryptjs';
import {
  getUserByUsername,
  getUserByPhone,
  getUserById,
  createUser,
  createBusiness,
  getBusinessById,
  getUserPermissions,
  createUserPermissions,
} from '../database/queries/auth.queries';
import {
  logAuthEvent,
  logPermissionDenied,
} from './auditService';
import { v4 as uuid } from 'uuid';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Owner registration data
 */
export interface OwnerRegistrationData {
  full_name: string;
  business_name: string;
  phone_number?: string;
  email?: string;
  username: string;
  password: string;
  confirm_password: string;
}

/**
 * User type with authentication info
 */
export interface AuthUser {
  id: string;
  business_id: string;
  full_name: string;
  username: string;
  phone_number?: string;
  role: 'owner' | 'employee';
  is_active: boolean;
  permissions: Set<string>;
  created_at: string;
  updated_at: string;
}

/**
 * User type without password hash
 */
export interface User {
  id: string;
  business_id: string;
  full_name: string;
  username: string;
  phone_number?: string;
  role: 'owner' | 'employee';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Login response
 */
export interface LoginResponse {
  success: boolean;
  user?: AuthUser;
  error?: string;
}

// ============================================================================
// PASSWORD OPERATIONS
// ============================================================================

/**
 * Hash a plaintext password using bcryptjs
 * 
 * Uses 10 salt rounds for security/performance balance.
 * Salt rounds: 10 = ~10ms per hash (good for mobile)
 * 
 * @param plaintext - Plaintext password to hash
 * @returns Promise<string> - Bcrypt hash
 * @throws Error if hashing fails
 */
export async function hashPassword(plaintext: string): Promise<string> {
  try {
    if (!plaintext || plaintext.length === 0) {
      throw new Error('Password cannot be empty');
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(plaintext, salt);
    
    return hash;
  } catch (error) {
    console.error('[AUTH] Password hashing failed:', error);
    throw error;
  }
}

/**
 * Verify a plaintext password against a hash
 * 
 * @param plaintext - Plaintext password to verify
 * @param hash - Bcrypt hash to compare against
 * @returns Promise<boolean> - true if password matches
 * @throws Error if verification fails
 */
export async function verifyPassword(
  plaintext: string,
  hash: string
): Promise<boolean> {
  try {
    if (!plaintext || !hash) {
      return false;
    }

    return await bcrypt.compare(plaintext, hash);
  } catch (error) {
    console.error('[AUTH] Password verification failed:', error);
    return false;
  }
}

// ============================================================================
// OWNER REGISTRATION
// ============================================================================

/**
 * Register a new business owner
 * 
 * Creates:
 * 1. New business record
 * 2. Owner user account with role='owner'
 * 3. Owner permissions
 * 4. Audit log entry
 * 
 * Validation:
 * - Business name must be unique
 * - Username must be unique within business
 * - Passwords must match and meet strength requirements
 * 
 * @param data - Owner registration data
 * @returns Promise<User> - Created user (without password_hash)
 * @throws Error with descriptive message on validation failure
 */
export async function registerOwner(
  data: OwnerRegistrationData
): Promise<User> {
  try {
    // Validate inputs
    validateRegistrationData(data);

    console.log('[AUTH] Starting owner registration for:', data.business_name);

    // Create business
    console.log('[AUTH] Creating business...');
    const business = await createBusiness({
      business_name: data.business_name,
      phone_number: data.phone_number,
      email: data.email,
      country: 'Zimbabwe', // Default for Phase 3
    });

    // Hash password
    console.log('[AUTH] Hashing password...');
    const passwordHash = await hashPassword(data.password);

    // Create user
    console.log('[AUTH] Creating owner user...');
    const user = await createUser({
      business_id: business.id,
      full_name: data.full_name,
      username: data.username,
      phone_number: data.phone_number,
      password_hash: passwordHash,
      role: 'owner',
      is_active: true,
    });

    // Set owner permissions
    const ownerPermissions = [
      { key: 'users.create', name: 'Create users' },
      { key: 'users.read', name: 'View users' },
      { key: 'users.update', name: 'Update users' },
      { key: 'users.delete', name: 'Delete users' },
      { key: 'permissions.manage', name: 'Manage permissions' },
      { key: 'business.settings', name: 'Business settings' },
      { key: 'reports.access', name: 'Access reports' },
      { key: 'inventory.manage', name: 'Manage inventory' },
      { key: 'sales.create', name: 'Create sales' },
      { key: 'purchases.create', name: 'Create purchases' },
      { key: 'audit.view', name: 'View audit logs' },
    ];

    console.log('[AUTH] Setting owner permissions...');
    await createUserPermissions(user.id, user.id, ownerPermissions);

    // Log audit event
    await logAuthEvent('user_created', user.id, business.id, {
      role: 'owner',
      business_name: business.business_name,
    });

    console.log('[AUTH] ✓ Owner registered successfully:', user.id);

    // Return user without password
    return sanitizeUser(user);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[AUTH] Registration failed:', message);
    throw error;
  }
}

/**
 * Validate owner registration data
 * 
 * @throws Error if validation fails
 */
function validateRegistrationData(data: OwnerRegistrationData): void {
  if (!data.full_name || data.full_name.trim().length === 0) {
    throw new Error('Full name is required');
  }

  if (!data.business_name || data.business_name.trim().length === 0) {
    throw new Error('Business name is required');
  }

  if (!data.username || data.username.length < 3) {
    throw new Error('Username must be at least 3 characters');
  }

  if (!data.password || data.password.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }

  if (data.password !== data.confirm_password) {
    throw new Error('Passwords do not match');
  }
}

// ============================================================================
// USER LOGIN
// ============================================================================

/**
 * Authenticate user by username or phone
 * 
 * @param usernameOrPhone - Username or phone number
 * @param password - Plaintext password
 * @param businessId - Business ID (required for scoped query)
 * @returns Promise<LoginResponse> - Login result with user and permissions
 */
export async function login(
  usernameOrPhone: string,
  password: string,
  businessId: string
): Promise<LoginResponse> {
  try {
    console.log('[AUTH] Login attempt for:', usernameOrPhone);

    // Try username first, then phone
    let user = await getUserByUsername(usernameOrPhone, businessId);
    
    if (!user) {
      user = await getUserByPhone(usernameOrPhone, businessId);
    }

    // User not found
    if (!user) {
      console.warn('[AUTH] User not found:', usernameOrPhone);
      await logAuthEvent('login_failed', 'unknown', businessId, {
        reason: 'user_not_found',
        attempted_username: usernameOrPhone,
      });
      return {
        success: false,
        error: 'Invalid username or password',
      };
    }

    // User not active
    if (!user.is_active) {
      console.warn('[AUTH] User inactive:', user.id);
      await logAuthEvent('login_failed', user.id, businessId, {
        reason: 'user_inactive',
      });
      return {
        success: false,
        error: 'Account is inactive',
      };
    }

    // Verify password
    const passwordValid = await verifyPassword(password, user.password_hash);

    if (!passwordValid) {
      console.warn('[AUTH] Invalid password for user:', user.id);
      await logAuthEvent('login_failed', user.id, businessId, {
        reason: 'invalid_password',
      });
      return {
        success: false,
        error: 'Invalid username or password',
      };
    }

    // Load permissions
    const permissions = await getUserPermissions(user.id);

    // Log success
    await logAuthEvent('login_success', user.id, businessId, {
      username: user.username,
      role: user.role,
    });

    console.log('[AUTH] ✓ Login successful for user:', user.id);

    // Return auth user
    const authUser: AuthUser = {
      id: user.id,
      business_id: user.business_id,
      full_name: user.full_name,
      username: user.username,
      phone_number: user.phone_number,
      role: user.role,
      is_active: user.is_active,
      permissions,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };

    return {
      success: true,
      user: authUser,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[AUTH] Login error:', message);
    return {
      success: false,
      error: 'An error occurred during login',
    };
  }
}

// ============================================================================
// CURRENT USER OPERATIONS
// ============================================================================

/**
 * Get current user with permissions
 * 
 * @param userId - User ID
 * @returns Promise<AuthUser | null> - User with permissions, or null
 */
export async function getCurrentUser(userId: string): Promise<AuthUser | null> {
  try {
    const user = await getUserById(userId);

    if (!user || !user.is_active) {
      return null;
    }

    const permissions = await getUserPermissions(userId);

    return {
      id: user.id,
      business_id: user.business_id,
      full_name: user.full_name,
      username: user.username,
      phone_number: user.phone_number,
      role: user.role,
      is_active: user.is_active,
      permissions,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };
  } catch (error) {
    console.error('[AUTH] Failed to get current user:', error);
    return null;
  }
}

/**
 * Logout user
 * 
 * @param userId - User ID
 * @param businessId - Business ID
 */
export async function logout(userId: string, businessId: string): Promise<void> {
  try {
    await logAuthEvent('logout', userId, businessId, {
      timestamp: new Date().toISOString(),
    });
    console.log('[AUTH] ✓ Logout recorded for user:', userId);
  } catch (error) {
    console.error('[AUTH] Logout error:', error);
    // Logout failure should not prevent app exit
  }
}

/**
 * Check if user has permission
 * 
 * @param userId - User ID
 * @param permissionKey - Permission key
 * @param businessId - Business ID (for audit logging)
 * @returns Promise<boolean> - true if user has permission
 */
export async function checkPermission(
  userId: string,
  permissionKey: string,
  businessId: string
): Promise<boolean> {
  try {
    const user = await getCurrentUser(userId);

    if (!user) {
      return false;
    }

    const hasPermission = user.permissions.has(permissionKey);

    if (!hasPermission) {
      await logPermissionDenied(userId, businessId, permissionKey);
    }

    return hasPermission;
  } catch (error) {
    console.error('[AUTH] Permission check failed:', error);
    return false;
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Remove password hash from user object
 * 
 * @param user - User record
 * @returns User without password_hash
 */
function sanitizeUser(user: any): User {
  const { password_hash, ...sanitized } = user;
  return sanitized;
}

// ============================================================================
// EXPORT AUTH SERVICE
// ============================================================================

export default {
  registerOwner,
  login,
  hashPassword,
  verifyPassword,
  getCurrentUser,
  logout,
  checkPermission,
};
