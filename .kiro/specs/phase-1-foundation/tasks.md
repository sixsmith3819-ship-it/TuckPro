# Implementation Plan: Phase 1 Foundation

## Overview

This implementation plan converts the Phase 1 Foundation design into discrete, executable coding tasks organized into 5 work streams. The tasks are sequenced to allow incremental development and validation at checkpoints. All tasks assume the design and requirements documents are available as reference during implementation.

---

## Work Stream 1: Project Setup and Configuration

### TASK-001: Initialize Expo project and install core dependencies
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: None
- **Files to Create/Modify**:
  - Create: `app.json` (Expo configuration)
  - Create: `package.json` (project manifest with dependencies)
  - Create: `tsconfig.json` (TypeScript configuration)
  - Create: `eas.json` (EAS Build configuration)
  - Create: `.env.example` (environment variables template)
  - Create: `tailwind.config.js` (Tailwind/NativeWind configuration)

- **Description**:
  Initialize the Expo project with TypeScript support and install all core dependencies: React Native, Expo, TypeScript, NativeWind, Tailwind CSS, Zustand, Drizzle ORM, expo-sqlite, React Navigation, and development tools.
  
- **Acceptance Criteria**:
  - Expo project initializes successfully with `npx create-expo-app@latest`
  - `package.json` includes all required dependencies (see design.md)
  - TypeScript configuration enables strict mode
  - Tailwind/NativeWind is configured for React Native
  - `app.json` and `eas.json` include appropriate build settings for iOS and Android
  - `.env.example` contains placeholder variables for database path and API endpoints
  - Project builds successfully without errors using `npx expo build:web` or EAS Build

- **Specific Requirements Reference**:
  - Requirements 1.6: Configuration files at project root

---

### TASK-002: Create project folder structure and configuration files
- **Status**: Required
- **Effort**: 0.5 days
- **Dependencies**: TASK-001
- **Files to Create/Modify**:
  - Create: `/app` directory with `App.tsx`
  - Create: `/components` directory with subdirectories: `/auth`, `/dashboard`, `/product`, `/layouts`, `/forms`, `/lists`, `/cards`, `/navigation`
  - Create: `/stores` directory (for Zustand stores)
  - Create: `/database` directory with subdirectories: `/migrations`
  - Create: `/types` directory for TypeScript type definitions
  - Create: `/utils` directory for utility functions
  - Create: `/hooks` directory for custom React hooks
  - Create: `/constants` directory for application constants
  - Create: `/assets` directory for images and other assets
  - Create: `/theme` directory for theme configuration
  - Create: `/validation` directory for validation schemas and functions
  - Create: `/services` directory for external service integrations
  - Create: `PROJECT_PROGRESS.md` at project root

- **Description**:
  Establish the complete folder structure following React Native best practices. Create placeholder `index.ts` files in each directory to export public APIs. Create `PROJECT_PROGRESS.md` documenting Phase 1 completion status.

- **Acceptance Criteria**:
  - All directories exist as specified
  - Each directory contains an appropriate `index.ts` or `index.tsx` for exports
  - `PROJECT_PROGRESS.md` documents current phase and outstanding work
  - Folder structure matches design document architecture
  - No compilation or import errors when navigating imports

- **Specific Requirements Reference**:
  - Requirements 1.1, 1.2, 1.3, 1.4, 1.5: Folder structure organization
  - Requirements 1.7: PROJECT_PROGRESS.md file

---

### TASK-003: Create TypeScript type definitions and interfaces
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: TASK-002
- **Files to Create/Modify**:
  - Create: `/types/index.ts` (main type exports)
  - Create: `/types/user.ts` (User, UserRole, Permissions types)
  - Create: `/types/product.ts` (Product, SKU types)
  - Create: `/types/inventory.ts` (InventoryMovement, MovementType types)
  - Create: `/types/sales.ts` (Sale type)
  - Create: `/types/supplier.ts` (Supplier type)
  - Create: `/types/store.ts` (Zustand store state interfaces)
  - Create: `/types/breakpoint.ts` (Breakpoint type definitions)

- **Description**:
  Define all TypeScript interfaces and types used throughout the application. Types should follow naming conventions and include comprehensive JSDoc comments explaining each type's purpose and usage.

- **Acceptance Criteria**:
  - All entity types defined (User, Product, Sale, InventoryMovement, Supplier)
  - All Zustand store state interfaces defined
  - Breakpoint type with 'xs', 'sm', 'md', 'lg', 'xl' variants
  - UserRole enum with 'owner' and 'employee' values
  - MovementType enum with 'purchase', 'sale', 'adjustment' values
  - All types are exported from `/types/index.ts`
  - TypeScript compilation succeeds with strict mode enabled
  - All types include JSDoc comments explaining purpose and usage

- **Specific Requirements Reference**:
  - Requirements 4.4: Store interfaces
  - Database schema entities from Requirements 10.1-10.5

---

### TASK-004: Create constants and configuration files
- **Status**: Required
- **Effort**: 0.5 days
- **Dependencies**: TASK-002
- **Files to Create/Modify**:
  - Create: `/constants/app.ts` (app-wide constants like splash duration, app name)
  - Create: `/constants/routes.ts` (route names for navigation)
  - Create: `/constants/validation.ts` (validation regex patterns, error messages)
  - Create: `/constants/index.ts` (exports all constants)

- **Description**:
  Centralize application-wide constants including app name, splash screen duration, navigation route names, and validation patterns. This allows easy configuration updates without searching through code.

- **Acceptance Criteria**:
  - App name, version, and splash duration defined
  - All navigation route names centralized
  - Validation patterns for phone numbers, emails, SKU format defined
  - Default error messages defined
  - Constants are immutable (const, not let)
  - All exports available from `/constants/index.ts`

- **Specific Requirements Reference**:
  - Requirements 1.6: Configuration files
  - Requirements 2.1, 2.3: Splash screen and navigation constants

---

### TASK-005: Set up project entry point and root component scaffold
- **Status**: Required
- **Effort**: 0.5 days
- **Dependencies**: TASK-002, TASK-003, TASK-004
- **Files to Create/Modify**:
  - Create: `/app/App.tsx` (root component)
  - Create: `/app/index.ts` (export root)
  - Modify: `app.json` (entry point configuration)

- **Description**:
  Create the root App component that initializes database, Zustand stores, and navigation structure. Set up error boundary and global providers. Create placeholder screens and navigation structure to be filled in by later tasks.

- **Acceptance Criteria**:
  - App component wraps all navigation and state providers
  - App initializes database on mount
  - App initializes Zustand stores
  - Navigation structure is set up with placeholder screens
  - Error boundary catches and logs errors
  - App component exports from both `/app/App.tsx` and `/app/index.ts`
  - No console errors or warnings on app startup

- **Specific Requirements Reference**:
  - Requirements 2.0: Navigation flow foundation

---

## Work Stream 2: Theme and Responsive System

### TASK-006: Create theme tokens file with design system values
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: TASK-002
- **Files to Create/Modify**:
  - Create: `/theme/tokens.ts` (all design tokens)
  - Create: `/theme/index.ts` (export tokens)

- **Description**:
  Implement the complete design system tokens file from design.md including color palettes, typography scales, spacing units, and breakpoint definitions. Each token should include comments explaining its purpose.

- **Acceptance Criteria**:
  - Primary color palette defined with all shades (50, 100, 500, 600, 700, 900)
  - Semantic colors defined (success, warning, error, info) with all shades
  - Neutral/gray palette defined with all required shades (50, 100, 200, 400, 600, 700, 800, 900)
  - Typography scales defined for h1-h6, body-lg/md/sm, and caption
  - Spacing scale defined with xs, sm, md, lg, xl, 2xl values
  - Breakpoints defined with correct pixel values (xs: 0, sm: 480, md: 768, lg: 1024, xl: 1280)
  - All tokens exported from `/theme/index.ts`
  - Colors match hex values in requirements design section
  - Typography includes font family, size, line height, and weight

- **Specific Requirements Reference**:
  - Requirements 5.1-5.9: Tailwind theme configuration with design tokens
  - Requirements 7.1-7.5: Centralized colors and semantic naming
  - Design System Visual Identity Specification in requirements

---

### TASK-007: Create theme configuration file and useTheme hook
- **Status**: Required
- **Effort**: 0.5 days
- **Dependencies**: TASK-006
- **Files to Create/Modify**:
  - Create: `/theme/config.ts` (Tailwind configuration object and useTheme hook)
  - Modify: `tailwind.config.js` (reference theme config from /theme/config.ts)

- **Description**:
  Implement the Tailwind/NativeWind configuration object that extends the default theme with custom design tokens. Create useTheme() hook for components to access theme values directly. Ensure tailwind.config.js imports and uses the config.

- **Acceptance Criteria**:
  - Tailwind configuration extends default theme with all custom tokens
  - Configuration includes all colors, spacing, breakpoints, and typography scales
  - useTheme() hook returns theme object correctly
  - tailwind.config.js imports and uses themeConfig from /theme/config.ts
  - Utility classes (bg-primary-500, text-gray-800, etc.) resolve correctly
  - Configuration is fully typed with TypeScript
  - All breakpoints are defined in Tailwind screens config

- **Specific Requirements Reference**:
  - Requirements 6.1-6.5: Theme configuration file and exports

---

### TASK-008: Create breakpoint store and responsive utilities
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: TASK-003, TASK-005
- **Files to Create/Modify**:
  - Create: `/stores/breakpointStore.ts` (Zustand breakpoint store)
  - Create: `/hooks/useBreakpoint.ts` (custom hook for breakpoint access)
  - Create: `/utils/responsive.ts` (responsive utility functions)

- **Description**:
  Implement the Zustand breakpoint store that tracks screen dimensions and current breakpoint. Set up Dimensions listener to update breakpoint on screen resize. Create useBreakpoint hook and responsive utility functions for components to access breakpoint information.

- **Acceptance Criteria**:
  - Breakpoint store initialized with current screen dimensions using Dimensions.get()
  - currentBreakpoint correctly maps width to xs/sm/md/lg/xl
  - isMobile computed value is true for xs/sm, false otherwise
  - isTablet computed value is true for md/lg/xl, false otherwise
  - Dimensions.addEventListener listener updates store on resize
  - useBreakpoint() hook returns store state correctly
  - Store persists state for offline access
  - All breakpoints defined with correct pixel boundaries
  - Store is initialized automatically on app startup

- **Specific Requirements Reference**:
  - Requirements 3.1-3.8: Zustand store for responsive state and breakpoints
  - Responsive Breakpoints definition in design system

---

### TASK-009: Create responsive layout components
- **Status**: Required
- **Effort**: 1.5 days
- **Dependencies**: TASK-008, TASK-007
- **Files to Create/Modify**:
  - Create: `/components/layouts/ResponsiveContainer.tsx`
  - Create: `/components/layouts/ResponsiveCard.tsx`
  - Create: `/components/forms/ResponsiveForm.tsx`
  - Create: `/components/lists/ResponsiveList.tsx`
  - Create: `/components/layouts/index.ts` (exports)
  - Create: `/components/forms/index.ts` (exports)
  - Create: `/components/lists/index.ts` (exports)

- **Description**:
  Implement responsive layout component templates that adapt based on current breakpoint. ResponsiveContainer handles width/padding, ResponsiveCard wraps content with theme styling, ResponsiveForm arranges fields responsively, ResponsiveList switches between mobile list and tablet table views. All components use useBreakpoint hook and theme tokens exclusively.

- **Acceptance Criteria**:
  - ResponsiveContainer adapts padding (px-4 on xs, px-6 on sm+) and constrains width on tablet+
  - ResponsiveCard uses responsive padding and border radius from theme tokens
  - ResponsiveForm renders single column on mobile (xs/sm), two columns on tablet (md+)
  - ResponsiveList renders FlatList on mobile, table-like ScrollView on tablet+
  - All components accept className prop for customization
  - All components use theme tokens exclusively (no hardcoded colors/spacing)
  - Components include TypeScript prop definitions and JSDoc comments
  - Components render correctly without console errors
  - Responsive behavior verified on xs, sm, md, lg, xl breakpoints

- **Specific Requirements Reference**:
  - Requirements 12.1-12.8: Responsive design foundation and component templates
  - Design: Responsive Component Templates section

---

### TASK-010: Create navigation component templates
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: TASK-008, TASK-007
- **Files to Create/Modify**:
  - Create: `/components/navigation/BottomNavigation.tsx` (mobile navigation)
  - Create: `/components/navigation/SideNavigation.tsx` (tablet navigation)
  - Create: `/components/navigation/index.ts` (exports)

- **Description**:
  Implement responsive navigation components that show BottomNavigation on mobile (xs/sm breakpoints) and SideNavigation on tablet (md+ breakpoints). Use useBreakpoint hook to determine which navigation to render. Include placeholder navigation items using theme tokens for styling.

- **Acceptance Criteria**:
  - BottomNavigation renders only on xs/sm breakpoints
  - SideNavigation renders only on md+ breakpoints
  - Navigation components use theme tokens for colors and spacing
  - Navigation items are defined as constants/arrays for easy customization
  - Components accept active route prop for highlighting current page
  - Components include navigation target definitions
  - No console errors on breakpoint transitions
  - Navigation styled with appropriate theme colors (primary-500 for active items)

- **Specific Requirements Reference**:
  - Requirements 12.4: Navigation components (BottomNavigation and SideNavigation)
  - Design: Navigation Components section

---

## Work Stream 3: Database and State Management

### TASK-011: Initialize SQLite database and Drizzle ORM
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: TASK-002, TASK-003
- **Files to Create/Modify**:
  - Create: `/database/index.ts` (database initialization and connection)
  - Create: `/database/connection.ts` (singleton connection pattern)

- **Description**:
  Set up SQLite database initialization using expo-sqlite and Drizzle ORM. Implement singleton database connection pattern to ensure only one database connection exists throughout app lifecycle. Add error handling for initialization failures and logging.

- **Acceptance Criteria**:
  - SQLite database opens/creates `tuckpro.db` file
  - Drizzle ORM is configured for expo-sqlite
  - Singleton connection ensures only one db instance
  - initializeDatabase() function handles errors gracefully
  - getDatabase() throws error if called before initialization
  - Database initialization logs success/failure to console
  - No network requests during database initialization
  - Database operations work completely offline

- **Specific Requirements Reference**:
  - Requirements 8.1-8.6: Drizzle ORM and SQLite database initialization
  - Requirements 11.1-11.5: Offline-first database verification

---

### TASK-012: Create database schema definitions
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: TASK-011
- **Files to Create/Modify**:
  - Create: `/database/schema.ts` (all table definitions using Drizzle)

- **Description**:
  Define all database tables using Drizzle ORM table definitions: users, products, sales, inventory_movements, suppliers. Include all columns, types, constraints, defaults, and foreign keys as specified in requirements. Create appropriate indexes for query performance.

- **Acceptance Criteria**:
  - users table with id, name, username_or_phone, password_hash, role, permissions, created_at, updated_at
  - products table with id, name, sku, buying_price_cents, selling_price_cents, category, stock_quantity, reorder_level, created_at, updated_at, created_by_user_id
  - sales table with id, sale_date, product_id, quantity_sold, selling_price_cents, total_cents, currency, created_by_user_id, created_at
  - inventory_movements table with id, product_id, movement_type, quantity_change, created_by_user_id, created_at, notes
  - suppliers table with id, name, contact_phone, email, address, created_at, updated_at
  - All tables have appropriate foreign key relationships
  - All UUID primary keys and defaults defined
  - All text columns with NOT NULL constraints specified
  - All indexes created on user_id, product_id, date columns
  - Schema matches TypeScript type definitions

- **Specific Requirements Reference**:
  - Requirements 10.1-10.7: Database schema scaffolding for core entities
  - Design: Entity-Relationship Diagram and Database Schema Definition

---

### TASK-013: Create migration system and initial migration
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: TASK-012
- **Files to Create/Modify**:
  - Create: `/database/migrations/index.ts` (migration executor)
  - Create: `/database/migrations/001_initial_schema.ts` (initial schema migration)

- **Description**:
  Implement the migration system using Drizzle ORM. Create migration executor that tracks applied migrations in schema_version table. Create first migration (001) that creates all initial tables from schema.ts. Ensure migrations are version-controlled, logged, and handle failures gracefully.

- **Acceptance Criteria**:
  - Migration system tracks applied migrations in schema_version table
  - Migrations execute in sequential order by version number
  - Each migration includes version number, name, and up() function
  - Initial migration creates all 5 tables and indexes
  - Migration system prevents duplicate execution
  - Migration failure logs error and prevents app startup
  - Migrations work completely offline
  - Migration timestamps logged for audit trail
  - Each migration file includes JSDoc comments explaining changes

- **Specific Requirements Reference**:
  - Requirements 9.1-9.8: Drizzle migrations with version tracking

---

### TASK-014: Create Zustand auth store
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: TASK-003, TASK-011
- **Files to Create/Modify**:
  - Create: `/stores/authStore.ts` (authentication state management)

- **Description**:
  Implement Zustand auth store managing authentication state including currentUser, isAuthenticated, userRole, and loginError. Include actions for login, register, logout, checkRegistrationState, and loadCurrentUser. Ensure all state changes are immutable and follow Zustand best practices.

- **Acceptance Criteria**:
  - Store exports useAuthStore hook
  - Initial state: currentUser=null, isAuthenticated=false, userRole=null, loginError=null, isLoading=false
  - login() action accepts username and password, queries database, updates state
  - register() action creates new user with owner role if first user
  - logout() clears all auth state
  - checkRegistrationState() returns true if users exist in database
  - loadCurrentUser() loads current session user from storage/database
  - All state updates are immutable
  - Error messages stored in loginError
  - isLoading flag set during async operations
  - All actions include error handling with try/catch

- **Specific Requirements Reference**:
  - Requirements 4.1, 4.3-4.5: Zustand stores for application state domains
  - Design: Auth Store pattern

---

### TASK-015: Create Zustand product store
- **Status**: Required
- **Effort**: 0.75 days
- **Dependencies**: TASK-003, TASK-011
- **Files to Create/Modify**:
  - Create: `/stores/productStore.ts` (product state management)

- **Description**:
  Implement Zustand product store managing product list, selected product, and product form state. Include actions for loadProducts, addProduct, updateProduct, deleteProduct, setSelectedProduct, setFormData, and reset. Follow the same patterns as auth store.

- **Acceptance Criteria**:
  - Store exports useProductStore hook
  - Initial state: products=[], selectedProduct=null, formData={}, isLoading=false, error=null
  - loadProducts() fetches all products from database
  - addProduct() inserts new product and adds to state
  - updateProduct() modifies product in database and state
  - deleteProduct() removes product from database and state
  - setSelectedProduct() updates selectedProduct state
  - setFormData() updates form state for new/edit operations
  - reset() clears all product state to initial values
  - All actions immutable and follow Zustand patterns
  - Error handling with try/catch

- **Specific Requirements Reference**:
  - Requirements 4.2, 4.3-4.5: Product store
  - Design: Product Store pattern

---

### TASK-016: Create Zustand inventory store
- **Status**: Required
- **Effort**: 0.75 days
- **Dependencies**: TASK-003, TASK-011
- **Files to Create/Modify**:
  - Create: `/stores/inventoryStore.ts` (inventory state management)

- **Description**:
  Implement Zustand inventory store managing inventory movements and low-stock items. Include actions for loadMovements, addMovement, getLowStockItems, and reset. Follow the same patterns as auth and product stores.

- **Acceptance Criteria**:
  - Store exports useInventoryStore hook
  - Initial state: movements=[], lowStockItems=[], isLoading=false, error=null
  - loadMovements() fetches all inventory movements from database
  - addMovement() records inventory transaction (purchase/sale/adjustment)
  - getLowStockItems() returns products below reorder_level
  - reset() clears all inventory state to initial values
  - All state updates immutable
  - Error handling with try/catch
  - Movement type validation (purchase/sale/adjustment)

- **Specific Requirements Reference**:
  - Requirements 4.3, 4.5: Inventory store following Zustand pattern

---

### TASK-017: Create stores index and initialize all stores on app startup
- **Status**: Required
- **Effort**: 0.5 days
- **Dependencies**: TASK-014, TASK-015, TASK-016, TASK-005
- **Files to Create/Modify**:
  - Create: `/stores/index.ts` (export all stores)
  - Modify: `/app/App.tsx` (initialize stores on app startup)

- **Description**:
  Export all Zustand stores from `/stores/index.ts` for convenient importing. Modify App.tsx root component to initialize all stores when app starts. Load initial breakpoint, auth state, and products from stores.

- **Acceptance Criteria**:
  - All stores exported from `/stores/index.ts`
  - App.tsx initializes breakpointStore on mount
  - App.tsx initializes authStore and loads current user
  - App.tsx initializes productStore
  - App.tsx initializes inventoryStore
  - All store initializations handle errors gracefully
  - Stores persist state for offline access
  - App does not render until essential stores are initialized

- **Specific Requirements Reference**:
  - Requirements 4.1-4.5: Store initialization and coordination

---

## Work Stream 4: Navigation and Placeholder Screens

### TASK-018: Create splash screen component
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: TASK-005, TASK-007, TASK-014
- **Files to Create/Modify**:
  - Create: `/components/auth/SplashScreen.tsx`
  - Modify: `/app/App.tsx` (integrate splash screen in navigation)

- **Description**:
  Implement splash screen that displays for 2-3 seconds showing TuckPro branding and app name using theme tokens. After delay, check registration state from authStore and navigate to appropriate screen (Registration if no users, Login if users exist).

- **Acceptance Criteria**:
  - Splash screen displays centered TuckPro branding/logo placeholder
  - App name displayed using h1 typography token
  - Splash duration is 2-3 seconds (configurable via constants)
  - After splash, checks registration state using authStore.checkRegistrationState()
  - If no registration: navigates to RegistrationScreen
  - If registered: navigates to LoginScreen
  - Uses theme colors (primary-500 for background)
  - No console errors
  - Navigation happens automatically without user interaction

- **Specific Requirements Reference**:
  - Requirements 2.1-2.6: Splash screen and conditional navigation
  - Splash Screen Flow in design

---

### TASK-019: Create placeholder screens (Registration, Login, Dashboard)
- **Status**: Required
- **Effort**: 1.5 days
- **Dependencies**: TASK-009, TASK-005, TASK-014
- **Files to Create/Modify**:
  - Create: `/app/screens/RegistrationScreen.tsx` (placeholder with form layout)
  - Create: `/app/screens/LoginScreen.tsx` (placeholder with form layout)
  - Create: `/app/screens/DashboardScreen.tsx` (placeholder with layout structure)
  - Create: `/app/screens/index.ts` (exports)
  - Modify: `/app/App.tsx` (integrate screens in navigation)

- **Description**:
  Create placeholder screens for the main app flows. RegistrationScreen shows form for new business owner. LoginScreen shows form for existing users. DashboardScreen shows main app interface with responsive layout showing different navigation based on breakpoint. All screens use responsive components and theme tokens.

- **Acceptance Criteria**:
  - RegistrationScreen includes name, username, password fields with responsive form layout
  - LoginScreen includes username and password fields with responsive form layout
  - DashboardScreen includes header, main content area, and responsive navigation (bottom for mobile, side for tablet)
  - All screens use ResponsiveContainer for layout
  - All screens use theme tokens for colors, spacing, typography
  - Forms include labels, input fields, and submit buttons
  - Buttons use primary color from theme
  - Text uses appropriate typography tokens (h1, h2, body-md, etc.)
  - No console errors
  - Screens accept navigation prop and can navigate between screens

- **Specific Requirements Reference**:
  - Requirements 2.1-2.5: Navigation flow
  - Requirements 12.1-12.8: Responsive components
  - Design: Navigation Architecture and Responsive Layout Wrapper

---

### TASK-020: Set up React Navigation stacks and navigation flow
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: TASK-018, TASK-019, TASK-005
- **Files to Create/Modify**:
  - Create: `/navigation/AuthStackNavigator.tsx` (Registration/Login navigation)
  - Create: `/navigation/AppStackNavigator.tsx` (Dashboard/authenticated navigation)
  - Create: `/navigation/RootNavigator.tsx` (root navigation with auth/app switching)
  - Create: `/navigation/index.ts` (exports)
  - Modify: `/app/App.tsx` (integrate RootNavigator)

- **Description**:
  Set up React Navigation stack navigators for different app states. Create auth stack for unauthenticated flow (Splash → Registration/Login), app stack for authenticated flow (Dashboard and feature screens), and root navigator that switches between stacks based on authentication state.

- **Acceptance Criteria**:
  - RootNavigator renders SplashStack initially
  - After splash, renders AuthStack if no registration, AppStack if authenticated
  - AuthStack includes RegistrationScreen and LoginScreen
  - AppStack includes DashboardScreen and placeholder screens for future features
  - Navigation state managed by authStore.isAuthenticated
  - Navigation reset() called when switching stacks to clear history
  - Logout from Dashboard returns to LoginScreen
  - No console errors during navigation transitions

- **Specific Requirements Reference**:
  - Requirements 2.1-2.5: Navigation flow
  - Design: Navigation Architecture

---

## Work Stream 5: Testing and Verification

### TASK-021: Set up testing environment and verification
- **Status**: Required
- **Effort**: 1 day
- **Dependencies**: All previous tasks
- **Files to Create/Modify**:
  - Create: `/tests` directory structure
  - Create: `jest.config.js` or `vitest.config.ts` (test configuration)
  - Create: Placeholder test files for core modules

- **Description**:
  Set up testing framework (Jest or Vitest) with React Native support. Create placeholder test files for database initialization, Zustand stores, and responsive components. Build project and verify no errors, test responsiveness across breakpoints, and verify offline functionality.

- **Acceptance Criteria**:
  - Testing framework configured for React Native/Expo
  - Placeholder tests created for database, stores, and components
  - Project builds successfully: `npx expo build:web` or `eas build`
  - No TypeScript compilation errors
  - App renders without console errors on startup
  - Responsive behavior verified on xs, sm, md, lg, xl breakpoints:
    - BottomNavigation visible only on xs/sm
    - SideNavigation visible only on md+
    - ResponsiveForm displays single column on xs/sm, two columns on md+
  - All theme tokens accessible to components
  - Database initializes without network calls
  - App functions completely offline
  - Project can be run with `npx expo start --web` without errors

- **Specific Requirements Reference**:
  - Requirements 11.1-11.5: Offline-first database verification
  - Requirements 12.7: Responsive components verified on all breakpoints
  - Acceptance Criteria Validation Checklist in requirements

---

## Checkpoint Tasks

### CHECKPOINT-01: Verify Project Setup and Database (after TASK-013)
- Ensure all directories and files created as specified
- Verify TypeScript compilation succeeds
- Verify database initializes without errors
- Verify migrations execute in sequence
- Verify all schema tables created correctly
- **Decision Point**: Proceed if all passes, return to task if issues found

### CHECKPOINT-02: Verify Theme and Responsive System (after TASK-010)
- Verify all theme tokens are accessible
- Verify Tailwind configuration includes all custom tokens
- Verify breakpoint store updates on screen resize
- Verify responsive components adapt correctly to breakpoint changes
- Verify navigation switches between Bottom/Side based on breakpoint
- **Decision Point**: Proceed if all passes, return to task if issues found

### CHECKPOINT-03: Verify Zustand Stores Integration (after TASK-017)
- Verify all stores initialize without errors
- Verify auth store manages authentication state
- Verify product store loads and manages products
- Verify inventory store loads movements
- Verify stores persist offline
- **Decision Point**: Proceed if all passes, return to task if issues found

### CHECKPOINT-04: Final Verification - Full Build and Functionality (after TASK-021)
- Verify project builds successfully
- Verify no console errors on app startup
- Verify splash screen displays and navigates correctly
- Verify auth flow works (registration → login → dashboard)
- Verify responsive layout adapts to all breakpoints
- Verify navigation switches between Bottom and Side variants
- Verify offline functionality works completely
- Verify all theme tokens used in components
- **Decision Point**: Complete Phase 1 if all passes, file issues for fixes

---

## Notes on Implementation

### Cross-Task Dependencies
- **Database Tasks (TASK-011 to TASK-013)** must complete before Zustand store tasks (TASK-014 to TASK-016)
- **Theme Tasks (TASK-006 to TASK-007)** must complete before responsive component tasks (TASK-009 to TASK-010)
- **Breakpoint Store (TASK-008)** must complete before responsive components can be built
- **All setup tasks (TASK-001 to TASK-005)** are prerequisites for all other work

### Code Patterns to Follow
- All Zustand stores follow the pattern defined in design.md
- All components use theme tokens exclusively from `/theme/tokens.ts`
- All database operations use Drizzle ORM from `/database/index.ts`
- All navigation uses React Navigation stacks
- All types defined in `/types` with TypeScript strict mode

### Testing Strategy
- Property tests not required for Phase 1 (foundation setup task)
- Unit tests for core functions (database operations, store actions) are sub-tasks marked optional
- Integration tests for navigation flow are sub-tasks marked optional
- Acceptance Criteria Validation Checklist serves as Phase 1 completion criteria

### Optional Sub-Tasks (marked with *)
- None for Phase 1. All tasks are required for foundation to be stable and testable.
- Testing tasks will be added in Phase 2 or as needed for specific features.

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["TASK-001", "TASK-002"] },
    { "id": 1, "tasks": ["TASK-003", "TASK-004", "TASK-006"] },
    { "id": 2, "tasks": ["TASK-005", "TASK-007", "TASK-011", "TASK-012"] },
    { "id": 3, "tasks": ["TASK-008", "TASK-013"] },
    { "id": 4, "tasks": ["TASK-009", "TASK-010", "TASK-014", "TASK-015", "TASK-016"] },
    { "id": 5, "tasks": ["TASK-017", "TASK-018", "TASK-019"] },
    { "id": 6, "tasks": ["TASK-020"] },
    { "id": 7, "tasks": ["TASK-021"] }
  ]
}
```

---

## Effort Summary

| Work Stream | Task Count | Total Effort | Critical Path |
|--|--|--|--|
| Project Setup | 5 | 3.5 days | Yes (prerequisite for all) |
| Theme & Responsive | 5 | 4.5 days | Yes (required for UI) |
| Database & State | 7 | 6.5 days | Yes (required for functionality) |
| Navigation & Screens | 3 | 3.5 days | Yes (integrates all systems) |
| Testing & Verification | 1 | 1 day | Yes (validates Phase 1) |
| **Total** | **21** | **~19 days** | — |

**Note**: Effort estimates assume experienced React Native developer. Actual time may vary based on familiarity with Expo, Zustand, Drizzle ORM, and NativeWind.

