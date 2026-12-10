/**
 * Storage Utilities
 * 
 * TASK-003: Device Storage Abstraction
 * 
 * Provides abstraction for AsyncStorage used in session persistence.
 * Compatible with React Native and Expo platforms.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================================
// STORAGE INTERFACE
// ============================================================================

/**
 * Secure storage interface
 * 
 * Uses AsyncStorage for device persistence.
 * Automatically handles JSON serialization/deserialization.
 */
const secureStorage = {
  /**
   * Store a string value
   * 
   * @param key - Storage key
   * @param value - String value to store
   * @throws Error if storage operation fails
   */
  async setItem(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
      console.log(`[STORAGE] ✓ Stored: ${key}`);
    } catch (error) {
      console.error(`[STORAGE] Error storing ${key}:`, error);
      throw error;
    }
  },

  /**
   * Store a JSON-serializable object
   * 
   * @param key - Storage key
   * @param value - Object to store (will be JSON serialized)
   * @throws Error if storage operation fails
   */
  async setObject<T>(key: string, value: T): Promise<void> {
    try {
      const json = JSON.stringify(value);
      await AsyncStorage.setItem(key, json);
      console.log(`[STORAGE] ✓ Stored object: ${key}`);
    } catch (error) {
      console.error(`[STORAGE] Error storing object ${key}:`, error);
      throw error;
    }
  },

  /**
   * Retrieve a string value
   * 
   * @param key - Storage key
   * @returns String value or null if not found
   * @throws Error if storage operation fails
   */
  async getItem(key: string): Promise<string | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value) {
        console.log(`[STORAGE] ✓ Retrieved: ${key}`);
      }
      return value;
    } catch (error) {
      console.error(`[STORAGE] Error retrieving ${key}:`, error);
      throw error;
    }
  },

  /**
   * Retrieve a JSON object
   * 
   * @param key - Storage key
   * @returns Parsed object or null if not found
   * @throws Error if storage operation fails or JSON parse fails
   */
  async getObject<T>(key: string): Promise<T | null> {
    try {
      const json = await AsyncStorage.getItem(key);
      if (!json) {
        return null;
      }
      const value = JSON.parse(json) as T;
      console.log(`[STORAGE] ✓ Retrieved object: ${key}`);
      return value;
    } catch (error) {
      console.error(`[STORAGE] Error retrieving object ${key}:`, error);
      throw error;
    }
  },

  /**
   * Check if key exists in storage
   * 
   * @param key - Storage key
   * @returns true if key exists
   * @throws Error if storage operation fails
   */
  async hasItem(key: string): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value !== null;
    } catch (error) {
      console.error(`[STORAGE] Error checking ${key}:`, error);
      return false;
    }
  },

  /**
   * Remove a single item from storage
   * 
   * @param key - Storage key
   * @throws Error if storage operation fails
   */
  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
      console.log(`[STORAGE] ✓ Removed: ${key}`);
    } catch (error) {
      console.error(`[STORAGE] Error removing ${key}:`, error);
      throw error;
    }
  },

  /**
   * Remove multiple items from storage
   * 
   * @param keys - Array of storage keys
   * @throws Error if storage operation fails
   */
  async removeItems(keys: string[]): Promise<void> {
    try {
      await AsyncStorage.multiRemove(keys);
      console.log(`[STORAGE] ✓ Removed ${keys.length} items`);
    } catch (error) {
      console.error('[STORAGE] Error removing items:', error);
      throw error;
    }
  },

  /**
   * Clear all data from storage
   * 
   * WARNING: This clears all stored data including sessions, settings, etc.
   * Use with caution!
   * 
   * @throws Error if storage operation fails
   */
  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
      console.log('[STORAGE] ✓ All storage cleared');
    } catch (error) {
      console.error('[STORAGE] Error clearing storage:', error);
      throw error;
    }
  },

  /**
   * Get all keys in storage
   * 
   * @returns Array of all storage keys
   * @throws Error if storage operation fails
   */
  async getAllKeys(): Promise<string[]> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      console.log(`[STORAGE] ✓ Found ${keys.length} keys in storage`);
      return keys;
    } catch (error) {
      console.error('[STORAGE] Error getting all keys:', error);
      return [];
    }
  },

  /**
   * Get storage size (approximate)
   * 
   * Note: AsyncStorage doesn't provide direct size reporting.
   * This estimates based on stored items.
   * 
   * @returns Approximate storage size in bytes
   * @throws Error if storage operation fails
   */
  async getSize(): Promise<number> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      let totalSize = 0;

      for (const key of keys) {
        const item = await AsyncStorage.getItem(key);
        if (item) {
          totalSize += key.length + item.length;
        }
      }

      console.log(`[STORAGE] ✓ Approximate storage size: ${totalSize} bytes`);
      return totalSize;
    } catch (error) {
      console.error('[STORAGE] Error calculating size:', error);
      return 0;
    }
  },
};

// ============================================================================
// STORAGE KEY CONSTANTS
// ============================================================================

/**
 * Standard storage keys used throughout the app
 */
export const STORAGE_KEYS = {
  // Session and authentication
  SESSION: 'tuckpro_session',
  AUTH_USER: 'tuckpro_auth_user',
  ACCESS_TOKEN: 'tuckpro_access_token',
  REFRESH_TOKEN: 'tuckpro_refresh_token',

  // User preferences
  THEME_PREFERENCE: 'tuckpro_theme',
  LANGUAGE_PREFERENCE: 'tuckpro_language',
  LAST_BUSINESS_ID: 'tuckpro_last_business_id',

  // App state
  APP_INITIALIZED: 'tuckpro_app_initialized',
  FIRST_LAUNCH: 'tuckpro_first_launch',

  // Data sync
  LAST_SYNC_TIME: 'tuckpro_last_sync_time',
  PENDING_SYNC_ITEMS: 'tuckpro_pending_sync_items',

  // Offline data
  OFFLINE_QUEUE: 'tuckpro_offline_queue',
};

// ============================================================================
// STORAGE UTILITIES
// ============================================================================

/**
 * Migrate old storage keys to new keys
 * 
 * Used when renaming or restructuring storage keys.
 * 
 * @param oldKey - Old storage key
 * @param newKey - New storage key
 * @throws Error if migration fails
 */
export async function migrateStorageKey(
  oldKey: string,
  newKey: string
): Promise<void> {
  try {
    const value = await secureStorage.getItem(oldKey);
    if (value) {
      await secureStorage.setItem(newKey, value);
      await secureStorage.removeItem(oldKey);
      console.log(`[STORAGE] ✓ Migrated ${oldKey} → ${newKey}`);
    }
  } catch (error) {
    console.error(`[STORAGE] Error migrating ${oldKey}:`, error);
    throw error;
  }
}

/**
 * Backup storage to debug string
 * 
 * Returns all storage contents as formatted string.
 * Useful for debugging.
 * 
 * @returns Storage backup as string
 */
export async function backupStorage(): Promise<string> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const backup: Record<string, string> = {};

    for (const key of keys) {
      const value = await AsyncStorage.getItem(key);
      if (value) {
        backup[key] = value;
      }
    }

    return JSON.stringify(backup, null, 2);
  } catch (error) {
    console.error('[STORAGE] Backup error:', error);
    return '';
  }
}

/**
 * Restore storage from backup
 * 
 * WARNING: This will overwrite existing storage.
 * Use with caution!
 * 
 * @param backupJson - JSON backup string
 * @throws Error if restore fails
 */
export async function restoreStorage(backupJson: string): Promise<void> {
  try {
    const backup = JSON.parse(backupJson) as Record<string, string>;

    // Clear existing storage
    await secureStorage.clear();

    // Restore from backup
    for (const [key, value] of Object.entries(backup)) {
      await secureStorage.setItem(key, value);
    }

    console.log('[STORAGE] ✓ Storage restored from backup');
  } catch (error) {
    console.error('[STORAGE] Restore error:', error);
    throw error;
  }
}

// ============================================================================
// EXPORT STORAGE UTILITIES
// ============================================================================

export default secureStorage;
