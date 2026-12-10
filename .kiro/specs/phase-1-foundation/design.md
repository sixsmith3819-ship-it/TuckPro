# Design Document: Phase 1 Foundation

## Overview

Phase 1 establishes the foundational architecture for TuckPro Business Manager, an offline-first React Native application for managing tuckshops and informal retail businesses. This design document specifies the application architecture, component system, database schema, state management, responsive design system, and configuration patterns that will guide implementation.

---

## Architecture

### Three-Layer Architecture

TuckPro follows a three-layer architecture optimized for offline-first mobile applications:

```
┌─────────────────────────────────────────────────────────────┐
│                    UI/PRESENTATION LAYER                    │
│  (React Components, Navigation, User Interactions)          │
├─────────────────────────────────────────────────────────────┤
│                    STATE MANAGEMENT LAYER                   │
│  (Zustand Stores, Business Logic, Data Transformation)      │
├─────────────────────────────────────────────────────────────┤
│                   DATA PERSISTENCE LAYER                    │
│  (SQLite Database, Drizzle ORM, Migrations)                 │
├─────────────────────────────────────────────────────────────┤
│           DEVICE SERVICES (Device API Abstraction)          │
│  (Dimensions, AsyncStorage, FileSystem)                     │
└─────────────────────────────────────────────────────────────┘
```

**Layer Responsibilities:**

- **UI Layer**: Handles all visual rendering, user input collection, and navigation between screens
- **State Layer**: Manages application state, business logic, and coordinates between UI and database layers
- **Persistence Layer**: Provides abstraction for SQLite database operations using Drizzle ORM
- **Device Services**: Abstracts React Native device APIs to allow testing and future platform changes

### Data Flow Diagram

```
User Interaction
      ↓
  UI Component (e.g., ProductForm)
      ↓
  Zustand Store Action (e.g., productStore.addProduct)
      ↓
  Business Logic / Validation
      ↓
  Database Operation (via Drizzle ORM)
      ↓
  SQLite Database ← Offline persistence
      ↓
  Store Updates ← Trigger re-renders
      ↓
  UI Re-renders
```

**Offline-First Principle**: All reads and writes target the local SQLite database. Future sync features (Phase 2+) will queue changes for server synchronization without disrupting local operations.

---

## Components and Interfaces

### Component Hierarchy

Components are organized into layers with clear dependencies:

```
Responsive Layout Components
├── ResponsiveContainer     (Width/padding adaptation)
├── ResponsiveCard          (Reusable card wrapper)
└── Layout Variants
    ├── MobileLayout        (xs/sm breakpoints)
    └── TabletLayout        (md/lg/xl breakpoints)

Navigation Components
├── BottomNavigation        (Mobile: xs/sm)
├── SideNavigation          (Tablet: md+)
└── NavigationStack         (React Navigation wrapper)

Feature Components
├── Auth Components
│   ├── SplashScreen
│   ├── LoginForm
│   └── RegistrationForm
├── Product Components
│   ├── ProductForm
│   ├── ProductList
│   └── ProductCard
└── Inventory Components
    ├── InventoryMovement
    └── StockLevel

Form Components
├── ResponsiveForm          (Layout adapter)
├── FormField               (Input wrapper)
├── FormSelect              (Dropdown)
└── FormDate                (Date picker)

Data Display Components
├── ResponsiveList          (List/Table adapter)
├── DataTable               (Tablet view)
└── ListItem                (Mobile view)
```

### Responsive Component Templates

#### ResponsiveContainer
```typescript
// /components/layouts/ResponsiveContainer.tsx
interface Props {
  children: React.ReactNode;
  variant?: 'page' | 'section' | 'card';
  className?: string;
}

// Adapts padding and max-width based on breakpoint
// xs/sm: full width with md padding
// md+: constrained width with centered layout
export function ResponsiveContainer({ children, variant = 'page', className }: Props) {
  const { currentBreakpoint } = useBreakpoint();
  
  const paddingClass = currentBreakpoint === 'xs' ? 'px-4' : 'px-6';
  const maxWidthClass = ['xs', 'sm'].includes(currentBreakpoint) ? '' : 'max-w-7xl mx-auto';
  
  return (
    <View className={`${paddingClass} ${maxWidthClass} ${className}`}>
      {children}
    </View>
  );
}
```

#### ResponsiveForm
```typescript
// /components/forms/ResponsiveForm.tsx
interface Props {
  children: React.ReactNode;
  onSubmit: (data: any) => void;
}

// Single column on mobile (xs/sm), two columns on tablet (md+)
export function ResponsiveForm({ children, onSubmit }: Props) {
  const { currentBreakpoint } = useBreakpoint();
  const isMobile = ['xs', 'sm'].includes(currentBreakpoint);
  
  return (
    <ScrollView className={isMobile ? 'flex-col' : 'flex-row flex-wrap'}>
      {Children.map(children, (child, index) => (
        <View key={index} className={isMobile ? 'w-full' : 'w-1/2 px-2'}>
          {child}
        </View>
      ))}
    </ScrollView>
  );
}
```

#### ResponsiveList
```typescript
// /components/lists/ResponsiveList.tsx
interface Props<T> {
  data: T[];
  renderItem: (item: T) => React.ReactNode;
  renderTable?: (data: T[]) => React.ReactNode;
}

// List on mobile (xs/sm), Table on tablet (md+)
export function ResponsiveList<T>({ data, renderItem, renderTable }: Props<T>) {
  const { currentBreakpoint } = useBreakpoint();
  const isMobile = ['xs', 'sm'].includes(currentBreakpoint);
  
  return isMobile ? (
    <FlatList
      data={data}
      renderItem={({ item }) => renderItem(item)}
      keyExtractor={(item) => item.id}
    />
  ) : (
    <ScrollView>{renderTable?.(data)}</ScrollView>
  );
}
```

#### BottomNavigation
```typescript
// /components/navigation/BottomNavigation.tsx
// Visible only on xs/sm breakpoints
export function BottomNavigation() {
  const { currentBreakpoint } = useBreakpoint();
  
  if (!['xs', 'sm'].includes(currentBreakpoint)) {
    return null;
  }
  
  return (
    <View className="flex-row justify-around bg-white border-t border-gray-200 h-16">
      {/* Tab items */}
    </View>
  );
}
```

#### SideNavigation
```typescript
// /components/navigation/SideNavigation.tsx
// Visible only on md+ breakpoints
export function SideNavigation() {
  const { currentBreakpoint } = useBreakpoint();
  
  if (!['md', 'lg', 'xl'].includes(currentBreakpoint)) {
    return null;
  }
  
  return (
    <View className="w-64 bg-gray-50 border-r border-gray-200">
      {/* Navigation items */}
    </View>
  );
}
```

#### ResponsiveCard
```typescript
// /components/cards/ResponsiveCard.tsx
interface Props {
  children: React.ReactNode;
  className?: string;
}

// Adapts padding and border radius based on breakpoint
export function ResponsiveCard({ children, className }: Props) {
  const { currentBreakpoint } = useBreakpoint();
  
  const paddingClass = currentBreakpoint === 'xs' ? 'p-3' : 'p-4';
  const radiusClass = currentBreakpoint === 'xs' ? 'rounded-lg' : 'rounded-xl';
  
  return (
    <View className={`${paddingClass} ${radiusClass} bg-white border border-gray-200 ${className}`}>
      {children}
    </View>
  );
}
```

---

## Navigation Design

### Navigation Architecture

The application uses React Navigation with stack-based navigation adapted to responsive layouts:

```
Root Navigation
├── Splash Stack
│   └── SplashScreen (2-3 seconds)
│       ↓ (after delay, check registration state)
│
├── Auth Stack (if no business owner registered)
│   ├── RegistrationScreen
│   └── LoginScreen (after first user created)
│
├── Auth Stack (if business owner exists)
│   ├── LoginScreen
│   └── → Dashboard on success
│
└── Dashboard Stack (authenticated)
    ├── DashboardScreen
    ├── ProductScreen
    ├── InventoryScreen
    ├── SalesScreen
    └── SettingsScreen
```

### Splash Screen Flow

```typescript
// /app/SplashScreen.tsx
function SplashScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(async () => {
      // Check registration state from Zustand
      const isRegistered = await authStore.checkRegistrationState();
      
      if (isRegistered) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'LoginStack' }],
        });
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: 'RegistrationStack' }],
        });
      }
    }, 2500); // 2.5 second splash
    
    return () => clearTimeout(timer);
  }, []);
  
  return (
    <View className="flex-1 bg-primary-500 justify-center items-center">
      {/* Logo and branding */}
    </View>
  );
}
```

### Responsive Layout Wrapper

```typescript
// /app/DashboardLayout.tsx
function DashboardLayout() {
  const { currentBreakpoint } = useBreakpoint();
  const isMobile = ['xs', 'sm'].includes(currentBreakpoint);
  
  return (
    <View className="flex-1 flex-row">
      {!isMobile && <SideNavigation />}
      
      <View className="flex-1">
        <NavigationStack />
      </View>
      
      {isMobile && <BottomNavigation />}
    </View>
  );
}
```

---

## State Management Architecture

### Store Structure and Patterns

All Zustand stores follow a consistent pattern:

```typescript
// Pattern: /stores/[domain]Store.ts
import { create } from 'zustand';

interface [Domain]State {
  // State properties
  data: Type[];
  selected: Type | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  load: () => Promise<void>;
  add: (item: Type) => Promise<void>;
  update: (id: string, item: Partial<Type>) => Promise<void>;
  delete: (id: string) => Promise<void>;
  setSelected: (item: Type | null) => void;
  reset: () => void;
}

export const use[Domain]Store = create<[Domain]State>((set, get) => ({
  // Initial state
  data: [],
  selected: null,
  isLoading: false,
  error: null,
  
  // Actions
  load: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await db.fetchFromTable();
      set({ data });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },
  
  add: async (item) => {
    try {
      await db.insertIntoTable(item);
      set((state) => ({ data: [...state.data, item] }));
    } catch (error) {
      set({ error: error.message });
    }
  },
  
  reset: () => set({
    data: [],
    selected: null,
    isLoading: false,
    error: null,
  }),
}));
```

### Breakpoint Store

```typescript
// /stores/breakpointStore.ts
import { create } from 'zustand';
import { Dimensions } from 'react-native';

export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const BREAKPOINTS = {
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

interface BreakpointState {
  currentWidth: number;
  currentBreakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
  
  updateDimensions: (width: number) => void;
  setBreakpoint: (width: number) => void;
}

export const useBreakpointStore = create<BreakpointState>((set) => {
  const getBreakpointFromWidth = (width: number): Breakpoint => {
    if (width < BREAKPOINTS.sm) return 'xs';
    if (width < BREAKPOINTS.md) return 'sm';
    if (width < BREAKPOINTS.lg) return 'md';
    if (width < BREAKPOINTS.xl) return 'lg';
    return 'xl';
  };
  
  const updateBreakpoint = (width: number) => {
    const breakpoint = getBreakpointFromWidth(width);
    set({
      currentWidth: width,
      currentBreakpoint: breakpoint,
      isMobile: breakpoint === 'xs' || breakpoint === 'sm',
      isTablet: breakpoint === 'md' || breakpoint === 'lg' || breakpoint === 'xl',
    });
  };
  
  // Initialize with current dimensions
  const { width } = Dimensions.get('window');
  const initialBreakpoint = getBreakpointFromWidth(width);
  
  return {
    currentWidth: width,
    currentBreakpoint: initialBreakpoint,
    isMobile: initialBreakpoint === 'xs' || initialBreakpoint === 'sm',
    isTablet: initialBreakpoint === 'md' || initialBreakpoint === 'lg' || initialBreakpoint === 'xl',
    
    updateDimensions: (width: number) => updateBreakpoint(width),
    setBreakpoint: (width: number) => updateBreakpoint(width),
  };
});

// Hook for components
export const useBreakpoint = () => {
  return useBreakpointStore();
};

// Initialize listener
export const initializeBreakpointListener = () => {
  Dimensions.addEventListener('change', ({ window: { width } }) => {
    useBreakpointStore.getState().updateDimensions(width);
  });
};
```

### Auth Store

```typescript
// /stores/authStore.ts
import { create } from 'zustand';
import { db } from '@/database';

export type UserRole = 'owner' | 'employee';

interface User {
  id: string;
  name: string;
  username_or_phone: string;
  role: UserRole;
  permissions?: Record<string, boolean>;
}

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  userRole: UserRole | null;
  loginError: string | null;
  isLoading: boolean;
  
  login: (username: string, password: string) => Promise<void>;
  register: (name: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  checkRegistrationState: () => Promise<boolean>;
  loadCurrentUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: null,
  isAuthenticated: false,
  userRole: null,
  loginError: null,
  isLoading: false,
  
  login: async (username: string, password: string) => {
    set({ isLoading: true, loginError: null });
    try {
      const user = await db.users.login(username, password);
      set({
        currentUser: user,
        isAuthenticated: true,
        userRole: user.role,
      });
    } catch (error) {
      set({ loginError: error.message });
    } finally {
      set({ isLoading: false });
    }
  },
  
  register: async (name: string, username: string, password: string) => {
    set({ isLoading: true, loginError: null });
    try {
      const user = await db.users.register(name, username, password);
      set({
        currentUser: user,
        isAuthenticated: true,
        userRole: user.role,
      });
    } catch (error) {
      set({ loginError: error.message });
    } finally {
      set({ isLoading: false });
    }
  },
  
  logout: () => {
    set({
      currentUser: null,
      isAuthenticated: false,
      userRole: null,
      loginError: null,
    });
  },
  
  checkRegistrationState: async () => {
    try {
      const count = await db.users.count();
      return count > 0;
    } catch {
      return false;
    }
  },
  
  loadCurrentUser: async () => {
    try {
      const user = await db.users.getCurrent();
      if (user) {
        set({
          currentUser: user,
          isAuthenticated: true,
          userRole: user.role,
        });
      }
    } catch (error) {
      set({ loginError: error.message });
    }
  },
}));
```

### Product Store

```typescript
// /stores/productStore.ts
interface Product {
  id: string;
  name: string;
  sku: string;
  buying_price_cents: number;
  selling_price_cents: number;
  category: string;
  stock_quantity: number;
  reorder_level: number;
  created_at: string;
  updated_at: string;
  created_by_user_id: string;
}

interface ProductState {
  products: Product[];
  selectedProduct: Product | null;
  formData: Partial<Product>;
  isLoading: boolean;
  error: string | null;
  
  loadProducts: () => Promise<void>;
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  setSelectedProduct: (product: Product | null) => void;
  setFormData: (data: Partial<Product>) => void;
  reset: () => void;
}

export const useProductStore = create<ProductState>((set) => ({
  // ... similar pattern to Auth Store
}));
```

### Inventory Store

```typescript
// /stores/inventoryStore.ts
interface InventoryMovement {
  id: string;
  product_id: string;
  movement_type: 'purchase' | 'sale' | 'adjustment';
  quantity_change: number;
  created_by_user_id: string;
  created_at: string;
  notes?: string;
}

interface InventoryState {
  movements: InventoryMovement[];
  lowStockItems: Product[];
  isLoading: boolean;
  error: string | null;
  
  loadMovements: () => Promise<void>;
  addMovement: (movement: InventoryMovement) => Promise<void>;
  getLowStockItems: () => Product[];
  reset: () => void;
}

export const useInventoryStore = create<InventoryState>((set) => ({
  // ... similar pattern
}));
```

---

## Data Models

### Database Initialization Pattern

```typescript
// /database/index.ts
import { openDatabase } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './schema';
import { executeMigrations } from './migrations';

let db: ReturnType<typeof drizzle>;

export const initializeDatabase = async () => {
  try {
    const sqliteDb = openDatabase('tuckpro.db');
    db = drizzle(sqliteDb, { schema });
    
    // Run all pending migrations
    await executeMigrations(sqliteDb);
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
};

export const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase first.');
  }
  return db;
};
```

### Entity-Relationship Diagram

```
┌─────────────────┐
│     Users       │
├─────────────────┤
│ id (UUID, PK)   │
│ name            │
│ username_phone  │
│ password_hash   │
│ role            │ ◄──────┐
│ permissions     │         │
│ created_at      │         │
│ updated_at      │         │
└─────────────────┘         │
       ▲                     │
       │ (created_by)        │
       │                     │
       │ ┌──────────────┐    │
       └─┤  Products    │    │
         ├──────────────┤    │
         │ id (UUID)    │    │
         │ name         │    │
         │ sku          │    │
         │ buying_price │    │
         │ selling_pric │    │
         │ category     │    │
         │ stock_qty    │    │
         │ reorder_lvl  │    │
         │ created_by   ├────┘
         │ created_at   │
         │ updated_at   │
         └──────────────┘
              ▲
              │ (product_id)
              │
         ┌────────────────────┐
         │      Sales         │
         ├────────────────────┤
         │ id (UUID, PK)      │
         │ sale_date          │
         │ product_id (FK)    │
         │ quantity_sold      │
         │ selling_price_cents│
         │ total_cents        │
         │ currency           │
         │ created_by_user_id │
         │ created_at         │
         └────────────────────┘

         ┌────────────────────────┐
         │ Inventory Movements    │
         ├────────────────────────┤
         │ id (UUID, PK)          │
         │ product_id (FK)        │
         │ movement_type          │
         │ quantity_change        │
         │ created_by_user_id (FK)│
         │ created_at             │
         │ notes                  │
         └────────────────────────┘

         ┌──────────────┐
         │  Suppliers   │
         ├──────────────┤
         │ id (UUID, PK)│
         │ name         │
         │ contact_phn  │
         │ email        │
         │ address      │
         │ created_at   │
         │ updated_at   │
         └──────────────┘
```

### Database Schema Definition

```typescript
// /database/schema.ts
import { sqliteTable, text, integer, real, blob } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  username_or_phone: text('username_or_phone').notNull().unique(),
  password_hash: text('password_hash').notNull(),
  role: text('role', { enum: ['owner', 'employee'] }).notNull().default('employee'),
  permissions: blob('permissions', { mode: 'json' }),
  created_at: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updated_at: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const products = sqliteTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  sku: text('sku').notNull().unique(),
  buying_price_cents: integer('buying_price_cents').notNull(),
  selling_price_cents: integer('selling_price_cents').notNull(),
  category: text('category'),
  stock_quantity: integer('stock_quantity').notNull().default(0),
  reorder_level: integer('reorder_level').notNull().default(10),
  created_at: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updated_at: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  created_by_user_id: text('created_by_user_id').notNull().references(() => users.id),
});

export const sales = sqliteTable('sales', {
  id: text('id').primaryKey(),
  sale_date: text('sale_date').notNull(),
  product_id: text('product_id').notNull().references(() => products.id),
  quantity_sold: integer('quantity_sold').notNull(),
  selling_price_cents: integer('selling_price_cents').notNull(),
  total_cents: integer('total_cents').notNull(),
  currency: text('currency').notNull().default('ZWL'),
  created_by_user_id: text('created_by_user_id').notNull().references(() => users.id),
  created_at: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const inventory_movements = sqliteTable('inventory_movements', {
  id: text('id').primaryKey(),
  product_id: text('product_id').notNull().references(() => products.id),
  movement_type: text('movement_type', { enum: ['purchase', 'sale', 'adjustment'] }).notNull(),
  quantity_change: integer('quantity_change').notNull(),
  created_by_user_id: text('created_by_user_id').notNull().references(() => users.id),
  created_at: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  notes: text('notes'),
});

export const suppliers = sqliteTable('suppliers', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  contact_phone: text('contact_phone'),
  email: text('email'),
  address: text('address'),
  created_at: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updated_at: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
});
```

### Migration System

```typescript
// /database/migrations/index.ts
import { SQLiteDatabase } from 'expo-sqlite';

export interface Migration {
  version: number;
  name: string;
  up: (db: SQLiteDatabase) => Promise<void>;
}

const migrations: Migration[] = [];

export const registerMigration = (migration: Migration) => {
  migrations.push(migration);
  migrations.sort((a, b) => a.version - b.version);
};

export const executeMigrations = async (db: SQLiteDatabase) => {
  try {
    // Create schema_version table if it doesn't exist
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS schema_version (
        id INTEGER PRIMARY KEY,
        version INTEGER UNIQUE NOT NULL,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL
      );
    `);
    
    // Get current version
    const result = await db.getFirstAsync<{ version: number }>(
      'SELECT MAX(version) as version FROM schema_version'
    );
    
    const currentVersion = result?.version ?? 0;
    
    // Apply pending migrations
    for (const migration of migrations) {
      if (migration.version > currentVersion) {
        console.log(`Applying migration: ${migration.version} - ${migration.name}`);
        
        await db.withTransactionAsync(async () => {
          await migration.up(db);
          
          await db.execAsync(`
            INSERT INTO schema_version (version, name, applied_at)
            VALUES (?, ?, datetime('now'));
          `, [migration.version, migration.name]);
        });
        
        console.log(`Migration ${migration.version} applied successfully`);
      }
    }
  } catch (error) {
    console.error('Migration execution failed:', error);
    throw error;
  }
};
```

### Initial Schema Migration

```typescript
// /database/migrations/001_initial_schema.ts
import { SQLiteDatabase } from 'expo-sqlite';
import { registerMigration } from './index';

const migration = {
  version: 1,
  name: 'Initial schema with users, products, sales, inventory_movements, suppliers',
  up: async (db: SQLiteDatabase) => {
    await db.execAsync(`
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

      CREATE TABLE IF NOT EXISTS suppliers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        contact_phone TEXT,
        email TEXT,
        address TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX idx_products_created_by ON products(created_by_user_id);
      CREATE INDEX idx_sales_product_id ON sales(product_id);
      CREATE INDEX idx_sales_user_id ON sales(created_by_user_id);
      CREATE INDEX idx_sales_date ON sales(sale_date);
      CREATE INDEX idx_inventory_movements_product_id ON inventory_movements(product_id);
      CREATE INDEX idx_inventory_movements_user_id ON inventory_movements(created_by_user_id);
      CREATE INDEX idx_inventory_movements_created_at ON inventory_movements(created_at);
    `);
  },
};

registerMigration(migration);
export default migration;
```

---

## Theme Design System

### Theme Tokens

```typescript
// /theme/tokens.ts
export const colors = {
  // Primary palette (Business teal/green)
  primary: {
    50: '#E8F7F5',
    100: '#C4EDE8',
    500: '#14A085',
    600: '#0F8470',
    700: '#0A6B59',
    900: '#052F28',
  },
  
  // Semantic colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  
  // Neutral palette
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    400: '#9CA3AF',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
    fontFamily: 'Roboto',
  },
  h2: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 36,
    fontFamily: 'Roboto',
  },
  h3: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
    fontFamily: 'Roboto',
  },
  'body-lg': {
    fontSize: 18,
    fontWeight: '400' as const,
    lineHeight: 28,
    fontFamily: 'Roboto',
  },
  'body-md': {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
    fontFamily: 'Roboto',
  },
  'body-sm': {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
    fontFamily: 'Roboto',
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
    fontFamily: 'Roboto',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
};

export const breakpoints = {
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export type Colors = typeof colors;
export type Typography = typeof typography;
export type Spacing = typeof spacing;
export type Breakpoints = typeof breakpoints;
```

### Theme Configuration

```typescript
// /theme/config.ts
import { colors, typography, spacing, breakpoints } from './tokens';

export const themeConfig = {
  colors,
  typography,
  spacing,
  breakpoints,
};

export const useTheme = () => {
  return themeConfig;
};

// Tailwind/NativeWind configuration export
export const tailwindConfig = {
  theme: {
    extend: {
      colors: {
        primary: colors.primary,
        success: colors.success,
        warning: colors.warning,
        error: colors.error,
        info: colors.info,
        gray: colors.gray,
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        '2xl': '48px',
      },
      screens: {
        'xs': '0px',
        'sm': '480px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
      },
      fontSize: {
        'h1': ['32px', { lineHeight: '40px', fontWeight: '700' }],
        'h2': ['28px', { lineHeight: '36px', fontWeight: '700' }],
        'h3': ['24px', { lineHeight: '32px', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'caption': ['12px', { lineHeight: '16px', fontWeight: '500' }],
      },
    },
  },
};
```

---

## Project Structure and Organization

### Folder Structure

```
TUCKPRO/
├── app/
│   ├── _layout.tsx                 # Root navigation layout
│   ├── index.tsx                   # Splash screen
│   ├── (auth)/
│   │   ├── _layout.tsx             # Auth stack layout
│   │   ├── register.tsx            # Registration screen
│   │   └── login.tsx               # Login screen
│   └── (dashboard)/
│       ├── _layout.tsx             # Dashboard layout
│       ├── index.tsx               # Dashboard home
│       ├── products/
│       ├── inventory/
│       ├── sales/
│       └── settings/
│
├── components/
│   ├── layouts/
│   │   ├── ResponsiveContainer.tsx
│   │   └── DashboardLayout.tsx
│   ├── navigation/
│   │   ├── BottomNavigation.tsx
│   │   └── SideNavigation.tsx
│   ├── cards/
│   │   └── ResponsiveCard.tsx
│   ├── forms/
│   │   ├── ResponsiveForm.tsx
│   │   ├── FormField.tsx
│   │   ├── FormSelect.tsx
│   │   └── FormDate.tsx
│   ├── lists/
│   │   ├── ResponsiveList.tsx
│   │   ├── ListItem.tsx
│   │   └── DataTable.tsx
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RegistrationForm.tsx
│   │   └── SplashScreen.tsx
│   ├── product/
│   │   ├── ProductForm.tsx
│   │   ├── ProductList.tsx
│   │   └── ProductCard.tsx
│   └── common/
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Text.tsx
│       └── Spinner.tsx
│
├── stores/
│   ├── breakpointStore.ts
│   ├── authStore.ts
│   ├── productStore.ts
│   ├── inventoryStore.ts
│   └── types.ts                    # Shared store types
│
├── database/
│   ├── index.ts                    # Database initialization
│   ├── schema.ts                   # Drizzle schema definitions
│   ├── migrations/
│   │   ├── index.ts                # Migration registry
│   │   └── 001_initial_schema.ts
│   └── operations/
│       ├── users.ts
│       ├── products.ts
│       ├── sales.ts
│       └── inventory.ts
│
├── theme/
│   ├── tokens.ts                   # Design tokens
│   └── config.ts                   # Theme configuration
│
├── types/
│   ├── index.ts                    # Shared TypeScript types
│   ├── database.ts
│   └── forms.ts
│
├── hooks/
│   ├── useBreakpoint.ts            # Already exported from store
│   ├── useTheme.ts
│   └── useAsync.ts
│
├── utils/
│   ├── uuid.ts                     # UUID generation
│   ├── validation.ts               # Form validation
│   └── formatting.ts               # Data formatting
│
├── constants/
│   ├── config.ts                   # App configuration
│   └── messages.ts                 # UI strings
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── navigation/
│   └── RootNavigator.tsx           # Navigation configuration
│
├── validation/
│   └── schemas.ts                  # Validation schemas
│
├── app.json                        # Expo configuration
├── eas.json                        # EAS Build configuration
├── tailwind.config.js              # Tailwind/NativeWind configuration
├── tsconfig.json                   # TypeScript configuration
├── .env.example                    # Environment variables template
└── PROJECT_PROGRESS.md             # Phase progress tracking
```

### Naming Conventions

**Files and Folders:**
- Folders: kebab-case (e.g., `auth-components`, `database-migrations`)
- Components: PascalCase (e.g., `ResponsiveForm.tsx`)
- Stores/Utilities: camelCase (e.g., `authStore.ts`, `validation.ts`)
- Constants: CONSTANT_CASE for exported constants
- Types: PascalCase (e.g., `Product`, `User`, `AuthState`)

**React Components:**
```typescript
// Functional components: PascalCase, exported as named export
export function ProductCard({ product }: Props) {
  return <View>...</View>;
}

// Props interface: ComponentName + 'Props'
interface ProductCardProps {
  product: Product;
  onSelect?: (product: Product) => void;
}
```

**Zustand Stores:**
```typescript
// Hook naming: 'use' + DomainName + 'Store'
export const useProductStore = create<ProductState>(...)

// Exported hook: 'use' + DomainName (without 'Store')
export const useProduct = () => useProductStore();
```

---

## Configuration Files

### app.json

```json
{
  "expo": {
    "name": "TuckPro",
    "slug": "tuckpro-business-manager",
    "version": "0.1.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "scheme": "tuckpro",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#14A085"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTabletMode": true,
      "bundleIdentifier": "com.tuckpro.business.manager"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#14A085"
      },
      "package": "com.tuckpro.business.manager",
      "permissions": ["READ_EXTERNAL_STORAGE", "WRITE_EXTERNAL_STORAGE"]
    },
    "web": {
      "bundler": "metro"
    },
    "plugins": [
      [
        "expo-build-properties",
        {
          "android": {
            "targetSdkVersion": "34"
          }
        }
      ]
    ]
  }
}
```

### tailwind.config.js

```javascript
// tailwind.config.js
const { tailwindConfig } = require('./theme/config');

module.exports = tailwindConfig;
```

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "resolveJsonModule": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolvePackageJsonExports": true,
    "resolvePackageJsonImports": true,
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"],
      "@/app": ["./app"],
      "@/components": ["./components"],
      "@/stores": ["./stores"],
      "@/database": ["./database"],
      "@/theme": ["./theme"],
      "@/types": ["./types"],
      "@/hooks": ["./hooks"],
      "@/utils": ["./utils"],
      "@/constants": ["./constants"],
      "@/assets": ["./assets"],
      "@/navigation": ["./navigation"],
      "@/validation": ["./validation"]
    }
  },
  "include": ["."],
  "exclude": ["node_modules", "dist", ".expo"]
}
```

### .env.example

```
# Database
DATABASE_PATH=./data/tuckpro.db
DATABASE_ENCRYPTION_ENABLED=false

# API (for future phases)
API_BASE_URL=http://localhost:3000
API_TIMEOUT_MS=30000

# Features
FEATURE_SYNC_ENABLED=false
FEATURE_ANALYTICS_ENABLED=false

# Logging
LOG_LEVEL=debug
```

---

## Error Handling

### Database Operations Wrapper

```typescript
// /database/operations/products.ts
import { getDatabase } from '@/database';
import { products } from '@/database/schema';
import { eq } from 'drizzle-orm';
import { Product } from '@/types';
import { generateUUID } from '@/utils/uuid';

const db = getDatabase();

export const productOperations = {
  async create(data: Omit<Product, 'id' | 'created_at' | 'updated_at'>) {
    const id = generateUUID();
    const now = new Date().toISOString();
    
    await db
      .insert(products)
      .values({
        ...data,
        id,
        created_at: now,
        updated_at: now,
      })
      .run();
    
    return { ...data, id, created_at: now, updated_at: now };
  },
  
  async getById(id: string) {
    const result = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .run();
    
    return result[0] || null;
  },
  
  async getAll() {
    return await db.select().from(products).run();
  },
  
  async update(id: string, data: Partial<Product>) {
    const now = new Date().toISOString();
    
    await db
      .update(products)
      .set({
        ...data,
        updated_at: now,
      })
      .where(eq(products.id, id))
      .run();
  },
  
  async delete(id: string) {
    await db.delete(products).where(eq(products.id, id)).run();
  },
  
  async getLowStock(threshold?: number) {
    const level = threshold ?? 10;
    
    return await db
      .select()
      .from(products)
      .where(sql`stock_quantity <= ${level}`)
      .run();
  },
};
```

---

## Implementation Patterns

### Form Component Integration

```typescript
// /components/product/ProductForm.tsx
import { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { ResponsiveForm } from '@/components/forms/ResponsiveForm';
import { FormField } from '@/components/forms/FormField';
import { Product } from '@/types';
import { useTheme } from '@/theme/config';
import { useBreakpoint } from '@/stores/breakpointStore';

interface ProductFormProps {
  initialData?: Partial<Product>;
  onSubmit: (data: Product) => void;
}

export function ProductForm({ initialData, onSubmit }: ProductFormProps) {
  const theme = useTheme();
  const { isMobile } = useBreakpoint();
  
  const [formData, setFormData] = useState(initialData || {});
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const handleSubmit = () => {
    // Validate and submit
    onSubmit(formData as Product);
  };
  
  return (
    <ScrollView className={isMobile ? 'flex-1 p-4' : 'flex-1 p-6'}>
      <ResponsiveForm onSubmit={handleSubmit}>
        <FormField
          label="Product Name"
          value={formData.name || ''}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
          error={errors.name}
        />
        <FormField
          label="SKU"
          value={formData.sku || ''}
          onChangeText={(text) => setFormData({ ...formData, sku: text })}
          error={errors.sku}
        />
        <FormField
          label="Category"
          value={formData.category || ''}
          onChangeText={(text) => setFormData({ ...formData, category: text })}
          error={errors.category}
        />
      </ResponsiveForm>
    </ScrollView>
  );
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Responsive Breakpoint Tracking

For any screen dimension change, the breakpoint store SHALL update the current breakpoint to the correct value based on the defined breakpoint thresholds.

**Validates: Requirements 3.1, 3.3, 3.4**

### Property 2: Navigation State Consistency

For any registration state check, if no business owner exists, the application SHALL navigate to registration; if a business owner exists, the application SHALL navigate to login.

**Validates: Requirements 2.2, 2.3, 2.4**

### Property 3: Zustand Store Immutability

For any store action that modifies state, the resulting state object SHALL be a new object reference (not mutated in place) to ensure React re-renders trigger correctly.

**Validates: Requirements 4.5**

### Property 4: Theme Token Consistency

For any component using theme tokens via NativeWind, the rendered styles SHALL match the values defined in `/theme/tokens.ts` with no hardcoded color or spacing values.

**Validates: Requirements 5.8, 12.8**

### Property 5: Database Migration Sequencing

For any sequence of pending migrations, they SHALL execute in ascending version order and each migration SHALL only run once, with the schema_version table recording each applied migration.

**Validates: Requirements 9.1, 9.3, 9.4, 9.5**

### Property 6: Offline-First Data Persistence

For any data written to the SQLite database while offline, that data SHALL persist and remain accessible after application restart without requiring network connectivity.

**Validates: Requirements 11.1, 11.2, 11.3, 11.4**

### Property 7: Responsive Component Adaptation

For any component using the breakpoint hook, rendering on xs/sm breakpoints SHALL differ from rendering on md+ breakpoints in layout, navigation type, or column structure according to design specifications.

**Validates: Requirements 12.1, 12.2, 12.3, 12.4, 12.5**

### Property 8: Entity Relationship Integrity

For any database operation creating related entities (e.g., a product created by a user), the foreign key relationship SHALL be enforced and queries referencing the relationship SHALL return consistent results.

**Validates: Requirements 10.1, 10.2, 10.3, 10.4, 10.5, 10.6**

---

## Testing Strategy

### Responsive Design Testing

**Unit Tests** (examples):
- Verify BottomNavigation component does NOT render on md+ breakpoints
- Verify SideNavigation component does NOT render on xs/sm breakpoints
- Verify ResponsiveContainer adapts padding correctly per breakpoint

**Device Testing** (manual verification):
- xs (0-480px): iPhone SE, iPhone 8, Pixel 3a
- sm (480-768px): iPhone 11, Pixel 5
- md (768-1024px): iPad Mini, Galaxy Tab A 7"
- lg (1024-1280px): iPad Air, Galaxy Tab S6
- xl (1280px+): iPad Pro 12.9"

### Offline Verification

**Manual Testing Checklist:**
- [ ] Database initializes without network connection
- [ ] All CRUD operations work offline (create, read, update, delete)
- [ ] Data persists after app restart without network
- [ ] No network requests appear in monitoring tools during basic operations
- [ ] Forms submit and save data to SQLite without internet

### State Management Testing

**Unit Tests**:
- Zustand store initialization returns correct initial state
- Store actions update state immutably
- Breakpoint store updates correctly on dimension change
- Auth store login/logout flows work correctly
- Domain stores (product, inventory) maintain consistency

---

## Implementation Roadmap

### Phase 1a: Project Setup (Days 1-2)
- Create folder structure
- Configure TypeScript, app.json, tailwind.config.js
- Initialize Zustand stores structure
- Create theme tokens and config

### Phase 1b: Database Foundation (Days 3-4)
- Initialize SQLite with Drizzle ORM
- Create migration system
- Implement initial schema migration
- Create database operation wrappers

### Phase 1c: Component Library (Days 5-6)
- Build responsive layout components
- Create navigation components
- Implement form component templates
- Create responsive list components

### Phase 1d: State and Navigation (Days 7-8)
- Implement all Zustand stores
- Create Splash Screen with navigation logic
- Set up Auth Stack
- Create Dashboard layout with responsive navigation

### Phase 1e: Integration and Testing (Days 9-10)
- Test responsive layouts on multiple device sizes
- Verify offline-first database operations
- Validate navigation flows
- Build and test with EAS Build

---

## Assumptions and Constraints

**Data Sync (Phase 2)**:
- Implement sync queue for server communication
- Add conflict resolution strategy
- Create sync status UI indicators

**Authentication Enhancement**:
- Add biometric authentication
- Implement session management
- Add password reset flow

**Advanced Features**:
- Implement search and filtering
- Add data export functionality
- Create reporting system

## Success Criteria

Upon completion of Phase 1 Foundation:

1. ✓ Project builds without errors
2. ✓ Splash screen displays and navigates correctly
3. ✓ Responsive layouts work on xs, sm, md, lg, xl breakpoints
4. ✓ Database initializes and migrations execute successfully
5. ✓ All Zustand stores are functional and immutable
6. ✓ No network requests occur during initialization or offline operations
7. ✓ Theme tokens are used consistently throughout components
8. ✓ All TypeScript types compile without errors
9. ✓ Project structure follows conventions and is documented
10. ✓ Ready for Phase 2 feature implementation

