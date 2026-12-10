/**
 * Session Service
 * 
 * TASK-003: Session Management and Persistence
 * 
 * Handles session persistence across app restarts.
 * Provides session creation, retrieval, validation, and cleanup.
 * Uses encrypted device storage for security.
 */

import * as Device from 'expo-device';
import secureStorage, { STORAGE_KEYS } from '../utils/storage';
import { getUserById, getBusinessById } from '../database/queries/auth.queries';
import { v4 as uuid } from 'uuid';

// ============================================================================
// TYPES
// ============================================================================

/**
 * User session
 */
export interface Session {
  userId: string;
  businessId: string;
  timestamp: number; // Session creation time (ms)
  deviceId: string;
  expiresAt: number; // Session expiration time (ms)
}

// ============================================================================
// CONSTANTS
// ============================================================================

// 24 hours
const SESSION_TIMEOUT = 24 * 60 * 60 * 1000;

// ============================================================================
// SESSION OPERATIONS
// ============================================================================

/**
 * Create a new session
 * 
 * @param userId - User ID
 * @param businessId - Business ID
 * @returns Created session
 */
export async function createSession(
  userId: string,
  businessId: string
): Promise<Session> {
  try {
    const deviceId = await getDeviceId();
    const now = Date.now();

    const session: Session = {
      userId,
      businessId,
      timestamp: now,
      deviceId,
      expiresAt: now + SESSION_TIMEOUT,
    };

    await saveSession(session);

    console.log('[SESSION] ✓ Session created for user:', userId);
    return session;
  } catch (error) {
    console.error('[SESSION] Failed to create session:', error);
    throw error;
  }
}

/**
 * Save session to device storage
 * 
 * Session is encrypted using base64 encoding.
 * Future: Upgrade to native encryption via expo-securestore
 * 
 * @param session - Session to save
 * @throws Error if save fails
 */
export async function saveSession(session: Session): Promise<void> {
  try {
    // For Phase 3, use base64 encoding
    // In production, use expo-securestore for native encryption
    const encoded = encodeSession(session);
    await secureStorage.setItem(STORAGE_KEYS.SESSION, encoded);

    console.log('[SESSION] ✓ Session saved');
  } catch (error) {
    console.error('[SESSION] Failed to save session:', error);
    throw error;
  }
}

/**
 * Get session from device storage
 * 
 * Retrieves and validates session. If invalid or expired,
 * session is cleared and null is returned.
 * 
 * @returns Session or null if not found/invalid
 */
export async function getSession(): Promise<Session | null> {
  try {
    const encoded = await secureStorage.getItem(STORAGE_KEYS.SESSION);

    if (!encoded) {
      return null;
    }

    // Decode session
    const session = decodeSession(encoded);

    // Validate session
    const isValid = await validateSession(session);

    if (!isValid) {
      await clearSession();
      return null;
    }

    console.log('[SESSION] ✓ Session retrieved');
    return session;
  } catch (error) {
    console.error('[SESSION] Failed to get session:', error);
    await clearSession();
    return null;
  }
}

/**
 * Validate session
 * 
 * Checks:
 * 1. Session not expired
 * 2. User still exists and is active
 * 3. Business still exists
 * 4. Device ID matches (optional, for security)
 * 
 * @param session - Session to validate
 * @returns true if session is valid
 */
export async function validateSession(session: Session): Promise<boolean> {
  try {
    // Check expiration
    if (Date.now() > session.expiresAt) {
      console.log('[SESSION] Session expired');
      return false;
    }

    // Verify user still exists and is active
    const user = await getUserById(session.userId);
    if (!user || !user.is_active) {
      console.log('[SESSION] User invalid or inactive');
      return false;
    }

    // Verify business still exists
    const business = await getBusinessById(session.businessId);
    if (!business) {
      console.log('[SESSION] Business not found');
      return false;
    }

    // Optional: Verify device ID matches
    const currentDeviceId = await getDeviceId();
    if (session.deviceId !== currentDeviceId) {
      console.warn('[SESSION] Device ID mismatch (possible device change)');
      // Don't fail validation for now - allow device changes
      // Future: Require re-authentication on device change
    }

    return true;
  } catch (error) {
    console.error('[SESSION] Validation error:', error);
    return false;
  }
}

/**
 * Check if valid session exists
 * 
 * @returns true if valid session exists
 */
export async function isSessionValid(): Promise<boolean> {
  const session = await getSession();
  return session !== null;
}

/**
 * Refresh session expiration
 * 
 * Extends session timeout by SESSION_TIMEOUT from now.
 * 
 * @returns Updated session or null if no active session
 */
export async function refreshSession(): Promise<Session | null> {
  try {
    const session = await getSession();

    if (!session) {
      return null;
    }

    const refreshed: Session = {
      ...session,
      timestamp: Date.now(),
      expiresAt: Date.now() + SESSION_TIMEOUT,
    };

    await saveSession(refreshed);
    console.log('[SESSION] ✓ Session refreshed');

    return refreshed;
  } catch (error) {
    console.error('[SESSION] Failed to refresh session:', error);
    return null;
  }
}

/**
 * Clear session from storage
 * 
 * Removes session and related auth tokens.
 * Called on logout or session expiration.
 */
export async function clearSession(): Promise<void> {
  try {
    const keysToRemove = [
      STORAGE_KEYS.SESSION,
      STORAGE_KEYS.AUTH_USER,
      STORAGE_KEYS.ACCESS_TOKEN,
      STORAGE_KEYS.REFRESH_TOKEN,
    ];

    await secureStorage.removeItems(keysToRemove);
    console.log('[SESSION] ✓ Session cleared');
  } catch (error) {
    console.error('[SESSION] Failed to clear session:', error);
  }
}

// ============================================================================
// SESSION ENCODING/DECODING
// ============================================================================

/**
 * Encode session for storage
 * 
 * Currently uses base64. Future: use native encryption.
 * 
 * @param session - Session to encode
 * @returns Encoded session
 */
function encodeSession(session: Session): string {
  try {
    const json = JSON.stringify(session);
    // Use base64 for Phase 3
    // In production: use expo-securestore for native encryption
    return Buffer.from(json).toString('base64');
  } catch (error) {
    console.error('[SESSION] Encoding error:', error);
    throw error;
  }
}

/**
 * Decode session from storage
 * 
 * @param encoded - Encoded session string
 * @returns Decoded session
 * @throws Error if decoding fails
 */
function decodeSession(encoded: string): Session {
  try {
    const json = Buffer.from(encoded, 'base64').toString('utf-8');
    return JSON.parse(json) as Session;
  } catch (error) {
    console.error('[SESSION] Decoding error:', error);
    throw new Error('Session decoding failed');
  }
}

// ============================================================================
// DEVICE ID
// ============================================================================

/**
 * Get unique device identifier
 * 
 * Uses:
 * 1. expo-device ID if available
 * 2. Generates and caches random ID as fallback
 * 
 * @returns Device identifier
 */
export async function getDeviceId(): Promise<string> {
  try {
    // Try to get device ID from expo-device
    let deviceId = Device.getDeviceId();

    if (deviceId) {
      console.log('[SESSION] Device ID from expo-device:', deviceId);
      return deviceId;
    }

    // Fallback: Generate and cache random ID
    console.log('[SESSION] No device ID available, generating...');

    // Check if we have a cached ID
    const cachedId = await secureStorage.getItem('tuckpro_device_id');

    if (cachedId) {
      console.log('[SESSION] Using cached device ID');
      return cachedId;
    }

    // Generate new ID
    deviceId = uuid();
    await secureStorage.setItem('tuckpro_device_id', deviceId);
    console.log('[SESSION] Generated and cached device ID');

    return deviceId;
  } catch (error) {
    console.error('[SESSION] Device ID error:', error);
    // Fallback to random ID
    return uuid();
  }
}

/**
 * Get device information for debugging
 * 
 * @returns Device info object
 */
export async function getDeviceInfo(): Promise<Record<string, any>> {
  try {
    const deviceId = await getDeviceId();

    return {
      deviceId,
      manufacturer: Device.manufacturer,
      modelName: Device.modelName,
      osName: Device.osName,
      osVersion: Device.osVersion,
      platformApiLevel: Device.platformApiLevel,
      deviceName: Device.deviceName,
      isPhysicalDevice: Device.isPhysicalDevice,
    };
  } catch (error) {
    console.error('[SESSION] Device info error:', error);
    return { error: 'Failed to get device info' };
  }
}

// ============================================================================
// SESSION UTILITIES
// ============================================================================

/**
 * Get session status for debugging
 * 
 * @returns Status information
 */
export async function getSessionStatus(): Promise<Record<string, any>> {
  try {
    const session = await getSession();
    const deviceId = await getDeviceId();

    if (!session) {
      return {
        isActive: false,
        deviceId,
        message: 'No active session',
      };
    }

    const now = Date.now();
    const timeUntilExpiry = session.expiresAt - now;
    const hoursUntilExpiry = timeUntilExpiry / (1000 * 60 * 60);

    return {
      isActive: true,
      userId: session.userId,
      businessId: session.businessId,
      deviceId: session.deviceId,
      createdAt: new Date(session.timestamp).toISOString(),
      expiresAt: new Date(session.expiresAt).toISOString(),
      hoursUntilExpiry: hoursUntilExpiry.toFixed(2),
    };
  } catch (error) {
    console.error('[SESSION] Status error:', error);
    return { error: 'Failed to get session status' };
  }
}

// ============================================================================
// EXPORT SESSION SERVICE
// ============================================================================

export default {
  createSession,
  getSession,
  saveSession,
  validateSession,
  isSessionValid,
  refreshSession,
  clearSession,
  getDeviceId,
  getDeviceInfo,
  getSessionStatus,
};
