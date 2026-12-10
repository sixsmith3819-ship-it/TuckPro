/**
 * Migration 001: Initial Schema
 * 
 * Creates all core tables for TuckPro Business Manager
 */

import { SQLiteDatabase } from 'expo-sqlite';
import { registerMigration } from './index';

const migration = {
  version: 1,
  name: 'Initial schema with users, products, sales, inventory_movements, suppliers',
  up: async (db: SQLiteDatabase) => {
    console.log('[MIGRATION 001] Creating initial schema...');
    
    await db.execAsync(\
      -- Users table
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        username_or_phone TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'employee' CHECK(role IN ('owner', 'employee')),
        permissions BLOB,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Products table
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        sku TEXT NOT NULL UNIQUE,
        buying_price_cents INTEGER NOT NULL,
        selling_price_cents INTEGER NOT NULL,
        category TEXT,
        stock_quantity INTEGER NOT NULL DEFAULT 0,
        reorder_level INTEGER NOT NULL DEFAULT 10,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_by_user_id TEXT NOT NULL,
        FOREIGN KEY (created_by_user_id) REFERENCES users(id)
      );

      -- Sales table
      CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        sale_date TEXT NOT NULL,
        product_id TEXT NOT NULL,
        quantity_sold INTEGER NOT NULL,
        selling_price_cents INTEGER NOT NULL,
        total_cents INTEGER NOT NULL,
        currency TEXT NOT NULL DEFAULT 'ZWL',
        created_by_user_id TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id),
        FOREIGN KEY (created_by_user_id) REFERENCES users(id)
      );

      -- Inventory movements table
      CREATE TABLE IF NOT EXISTS inventory_movements (
        id TEXT PRIMARY KEY,
        product_id TEXT NOT NULL,
        movement_type TEXT NOT NULL CHECK(movement_type IN ('purchase', 'sale', 'adjustment')),
        quantity_change INTEGER NOT NULL,
        created_by_user_id TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        notes TEXT,
        FOREIGN KEY (product_id) REFERENCES products(id),
        FOREIGN KEY (created_by_user_id) REFERENCES users(id)
      );

      -- Suppliers table
      CREATE TABLE IF NOT EXISTS suppliers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        contact_phone TEXT,
        email TEXT,
        address TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Create indexes for performance
      CREATE INDEX IF NOT EXISTS idx_products_created_by ON products(created_by_user_id);
      CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
      CREATE INDEX IF NOT EXISTS idx_sales_product_id ON sales(product_id);
      CREATE INDEX IF NOT EXISTS idx_sales_user_id ON sales(created_by_user_id);
      CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(sale_date);
      CREATE INDEX IF NOT EXISTS idx_inventory_product_id ON inventory_movements(product_id);
      CREATE INDEX IF NOT EXISTS idx_inventory_user_id ON inventory_movements(created_by_user_id);
      CREATE INDEX IF NOT EXISTS idx_inventory_created_at ON inventory_movements(created_at);
      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username_or_phone);
    \);
    
    console.log('[MIGRATION 001] Initial schema created successfully');
  },
};

// Register the migration
registerMigration(migration);

export default migration;
