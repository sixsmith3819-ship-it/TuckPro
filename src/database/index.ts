/**
 * Database Connection and Initialization
 * 
 * Sets up SQLite database with Drizzle ORM
 * Provides singleton database instance for the entire app
 */

import { openDatabase, type SQLiteDatabase } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './schema';

let db: ReturnType<typeof drizzle> | null = null;
let sqliteDb: SQLiteDatabase | null = null;

/**
 * Initialize the database connection
 * This should be called once during app startup
 */
export const initializeDatabase = async (): Promise<void> => {
  try {
    console.log('[DB] Initializing database...');
    
    // Open or create the SQLite database
    sqliteDb = openDatabase('tuckpro.db');
    
    // Initialize Drizzle ORM with the database
    db = drizzle(sqliteDb, { schema });
    
    console.log('[DB] Database initialized successfully');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[DB] Database initialization failed:', errorMessage);
    throw new Error(Database initialization failed: \);
  }
};

/**
 * Get the database instance
 * Throws error if database hasn't been initialized
 */
export const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
};

/**
 * Get the raw SQLite database instance
 */
export const getRawDatabase = (): SQLiteDatabase => {
  if (!sqliteDb) {
    throw new Error('SQLite database not initialized.');
  }
  return sqliteDb;
};

/**
 * Check if database is initialized
 */
export const isDatabaseReady = (): boolean => {
  return db !== null && sqliteDb !== null;
};

/**
 * Close database connection
 */
export const closeDatabase = async (): Promise<void> => {
  if (sqliteDb) {
    try {
      await sqliteDb.closeAsync();
      console.log('[DB] Database closed successfully');
    } catch (error) {
      console.error('[DB] Error closing database:', error);
    } finally {
      db = null;
      sqliteDb = null;
    }
  }
};

export default { initializeDatabase, getDatabase, getRawDatabase, isDatabaseReady, closeDatabase };
