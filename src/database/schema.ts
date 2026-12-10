/**
 * Database Schema
 * 
 * Drizzle ORM table definitions for all core entities
 */

import { sqliteTable, text, integer, blob, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// ============================================================================
// USERS TABLE
// ============================================================================

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  username_or_phone: text('username_or_phone').notNull().unique(),
  password_hash: text('password_hash').notNull(),
  role: text('role', { enum: ['owner', 'employee'] }).notNull().default('employee'),
  permissions: blob('permissions', { mode: 'json' }),
  created_at: text('created_at')
    .notNull()
    .default(sql\CURRENT_TIMESTAMP\),
  updated_at: text('updated_at')
    .notNull()
    .default(sql\CURRENT_TIMESTAMP\),
});

// ============================================================================
// PRODUCTS TABLE
// ============================================================================

export const products = sqliteTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  sku: text('sku').notNull().unique(),
  buying_price_cents: integer('buying_price_cents').notNull(),
  selling_price_cents: integer('selling_price_cents').notNull(),
  category: text('category'),
  stock_quantity: integer('stock_quantity').notNull().default(0),
  reorder_level: integer('reorder_level').notNull().default(10),
  created_at: text('created_at')
    .notNull()
    .default(sql\CURRENT_TIMESTAMP\),
  updated_at: text('updated_at')
    .notNull()
    .default(sql\CURRENT_TIMESTAMP\),
  created_by_user_id: text('created_by_user_id').notNull().references(() => users.id),
});

// ============================================================================
// SALES TABLE
// ============================================================================

export const sales = sqliteTable('sales', {
  id: text('id').primaryKey(),
  sale_date: text('sale_date').notNull(),
  product_id: text('product_id').notNull().references(() => products.id),
  quantity_sold: integer('quantity_sold').notNull(),
  selling_price_cents: integer('selling_price_cents').notNull(),
  total_cents: integer('total_cents').notNull(),
  currency: text('currency').notNull().default('ZWL'),
  created_by_user_id: text('created_by_user_id').notNull().references(() => users.id),
  created_at: text('created_at')
    .notNull()
    .default(sql\CURRENT_TIMESTAMP\),
});

// ============================================================================
// INVENTORY MOVEMENTS TABLE
// ============================================================================

export const inventory_movements = sqliteTable('inventory_movements', {
  id: text('id').primaryKey(),
  product_id: text('product_id').notNull().references(() => products.id),
  movement_type: text('movement_type', { enum: ['purchase', 'sale', 'adjustment'] })
    .notNull(),
  quantity_change: integer('quantity_change').notNull(),
  created_by_user_id: text('created_by_user_id').notNull().references(() => users.id),
  created_at: text('created_at')
    .notNull()
    .default(sql\CURRENT_TIMESTAMP\),
  notes: text('notes'),
});

// ============================================================================
// SUPPLIERS TABLE
// ============================================================================

export const suppliers = sqliteTable('suppliers', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  contact_phone: text('contact_phone'),
  email: text('email'),
  address: text('address'),
  created_at: text('created_at')
    .notNull()
    .default(sql\CURRENT_TIMESTAMP\),
  updated_at: text('updated_at')
    .notNull()
    .default(sql\CURRENT_TIMESTAMP\),
});

// ============================================================================
// EXPORT ALL TABLES
// ============================================================================

export const allTables = {
  users,
  products,
  sales,
  inventory_movements,
  suppliers,
};

export default allTables;
