/**
 * Migration System
 * 
 * Tracks and executes database migrations in sequence
 * Maintains schema version for reproducibility
 */

import { SQLiteDatabase } from 'expo-sqlite';

export interface Migration {
  version: number;
  name: string;
  up: (db: SQLiteDatabase) => Promise<void>;
}

// Store all migrations
const migrations: Migration[] = [];

/**
 * Register a migration
 */
export const registerMigration = (migration: Migration): void => {
  migrations.push(migration);
  // Keep migrations sorted by version
  migrations.sort((a, b) => a.version - b.version);
};

/**
 * Get all registered migrations
 */
export const getMigrations = (): Migration[] => {
  return [...migrations];
};

/**
 * Execute all pending migrations
 */
export const executeMigrations = async (db: SQLiteDatabase): Promise<void> => {
  try {
    console.log('[MIGRATION] Starting migration execution...');
    
    // Create schema_version table to track applied migrations
    await db.execAsync(\
      CREATE TABLE IF NOT EXISTS schema_version (
        id INTEGER PRIMARY KEY,
        version INTEGER UNIQUE NOT NULL,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL
      );
    \);
    
    // Get current schema version
    const result = await db.getFirstAsync<{ version: number }>(
      'SELECT MAX(version) as version FROM schema_version'
    );
    
    const currentVersion = result?.version ?? 0;
    console.log(\[MIGRATION] Current schema version: \\);
    
    // Execute pending migrations
    for (const migration of migrations) {
      if (migration.version > currentVersion) {
        console.log(\[MIGRATION] Applying migration \: \...\);
        
        try {
          await db.withTransactionAsync(async () => {
            // Execute migration
            await migration.up(db);
            
            // Record migration in schema_version table
            await db.runAsync(
              \INSERT INTO schema_version (version, name, applied_at) 
               VALUES (?, ?, datetime('now'))\,
              [migration.version, migration.name]
            );
          });
          
          console.log(\[MIGRATION] ✓ Migration \ applied successfully\);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          console.error(
            \[MIGRATION] ✗ Migration \ failed: \\
          );
          throw error;
        }
      }
    }
    
    console.log('[MIGRATION] All migrations completed successfully');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[MIGRATION] Migration execution failed:', errorMessage);
    throw new Error(\Migration execution failed: \\);
  }
};

export default {
  registerMigration,
  getMigrations,
  executeMigrations,
};
