# Requirements Document

## Phase 1: Foundation Setup

## Introduction

Phase 1 establishes the foundational architecture and infrastructure for TuckPro Business Manager. This phase creates the project scaffolding, implements responsive design systems, initializes database infrastructure with version tracking, configures centralized theme management, and sets up state management for a fully offline-first Android business management application.

The phase encompasses 12 discrete tasks organized into 4 work streams: Project Setup, Design System Foundation, Database Infrastructure, and State Management Configuration. All implementations must support complete offline functionality and responsive design across smartphones and tablets.

---

## Glossary

- **TuckPro**: The offline-first business management application for tuckshops and informal retailers
- **Expo**: The development framework for React Native applications
- **React Native**: Cross-platform mobile application framework
- **SQLite**: Embedded relational database engine for local data storage
- **Drizzle ORM**: Object-relational mapper for database operations and migrations
- **Zustand**: Lightweight state management library for React applications
- **NativeWind**: Tailwind CSS engine for React Native styling
- **Design Token**: A named design value (color, spacing, font size, breakpoint) stored centrally
- **Responsive Breakpoint**: A screen width threshold that triggers layout changes
- **Migration**: Version-controlled database schema change managed by Drizzle ORM
- **State Store**: Zustand store instance managing application state
- **Theme Configuration**: Centralized file defining all design tokens and visual identity
- **Splash Screen**: Initial screen displayed when the application starts
- **Dashboard**: Primary navigation hub after login or registration
- **Registration State**: Boolean indicating whether the business owner has completed initial setup
- **Business Owner**: Primary administrator account with full application access
- **Employee**: Secondary account with configurable permissions, created by business owner
- **Offline-First**: Application architecture where all core functionality operates without internet connection
- **Component Library**: Reusable UI elements following the design system
- **Project Root**: Workspace directory for the TuckPro application (`c:\Users\terre\Desktop\TUCKPRO`)

---

## Requirements

### Requirement 1: Project Initialization and Folder Structure

**User Story:** As a developer, I want a well-organized project structure following React Native best practices, so that the codebase remains maintainable and scalable as features are added.

#### Acceptance Criteria

1. WHEN the project is initialized, THE Project SHALL create a folder structure with `/app`, `/components`, `/stores`, `/services`, `/database`, `/types`, `/utils`, `/hooks`, `/constants`, `/assets`, `/navigation`, and `/validation` directories.

2. WHEN database migrations are added, THE Project SHALL store all Drizzle migration files in `/database/migrations` with sequential numbering and version tracking.

3. WHEN themes or design tokens are defined, THE Project SHALL store configuration in `/theme/tokens.ts` and `/theme/config.ts`.

4. WHEN new components are created, THE Project SHALL organize them in `/components` with subdirectories for feature groups (e.g., `/components/auth`, `/components/dashboard`, `/components/product`).

5. WHEN state stores are implemented, THE Project SHALL store all Zustand stores in `/stores` with individual files per domain (e.g., `authStore.ts`, `productStore.ts`, `breakpointStore.ts`).

6. WHEN environment or build configuration is needed, THE Project SHALL include `.env.example`, `app.json`, `eas.json`, and `tsconfig.json` at project root with appropriate settings for Expo and EAS Build.

7. THE Project SHALL include a `PROJECT_PROGRESS.md` file at the root documenting completed phases and outstanding work.

---

### Requirement 2: Splash Screen and Conditional Navigation Flow

**User Story:** As a user, I want the application to display a splash screen on startup and then navigate me based on my registration state, so that I see appropriate content without confusion.

#### Acceptance Criteria

1. WHEN the application starts, THE Application SHALL display a Splash Screen component for 2-3 seconds.

2. WHEN the splash screen is dismissed, THE Application SHALL check the registration state from the Zustand store.

3. IF registration state indicates a business owner has not been registered, THEN THE Application SHALL navigate to the Registration screen where the owner can create their account.

4. IF registration state indicates a business owner exists, THEN THE Application SHALL navigate to the Login screen where existing users can authenticate.

5. AFTER successful login, THE Application SHALL navigate to the Dashboard screen.

6. THE Splash Screen SHALL display the TuckPro branding, logo (if available as a placeholder), and application name using the centralized theme configuration.

7. WHEN the user logs out from the Dashboard, THE Application SHALL return the user to the Login screen and clear session state from Zustand stores.

---

### Requirement 3: Zustand Store for Responsive State and Breakpoints

**User Story:** As a developer, I want a unified state management system that tracks responsive breakpoints and application state, so that the UI can adapt efficiently to screen size changes.

#### Acceptance Criteria

1. THE Application SHALL create a Zustand store at `/stores/breakpointStore.ts` that tracks the current screen width in pixels.

2. THE Store SHALL define breakpoints as: `xs: 0`, `sm: 480`, `md: 768`, `lg: 1024`, `xl: 1280`, following Android device size conventions.

3. WHEN the screen is resized, THE Store SHALL update the current breakpoint based on the screen width and notify all subscribed components.

4. THE Store SHALL export a custom hook `useBreakpoint()` that allows components to access the current breakpoint name and width.

5. THE Store SHALL export a computed value `isMobile` (true when breakpoint is `xs` or `sm`) and `isTablet` (true when breakpoint is `md`, `lg`, or `xl`).

6. WHEN a component mounts, THE Component SHALL subscribe to breakpoint changes and re-render when the breakpoint changes.

7. THE Store SHALL be initialized at application startup with the initial screen dimensions from React Native's Dimensions API.

8. THE Store SHALL persist breakpoint calculations to allow offline access to responsive state without network calls.

---

### Requirement 4: Zustand Stores for Application State Domains

**User Story:** As a developer, I want modular state stores organized by domain (auth, products, inventory), so that state management remains organized and testable as the application grows.

#### Acceptance Criteria

1. WHEN authentication state is needed, THE Application SHALL provide `/stores/authStore.ts` with Zustand hook managing currentUser, isAuthenticated, userRole, and loginError.

2. WHEN product state is needed, THE Application SHALL provide `/stores/productStore.ts` with Zustand hook managing product list, selectedProduct, and product form state.

3. WHEN inventory state is needed, THE Application SHALL provide `/stores/inventoryStore.ts` with Zustand hook managing stock levels, low-stock items, and inventory transaction history.

4. THE Store files SHALL define TypeScript interfaces for all state properties and exported actions.

5. WHEN a store action is called, THE Store SHALL update state immutably using Zustand's recommended patterns.

6. EACH Store file SHALL include clear JSDoc comments explaining store purpose, state shape, and exported actions.

---

### Requirement 5: Tailwind/NativeWind Theme Configuration with Design Tokens

**User Story:** As a designer and developer, I want centralized theme configuration using Tailwind design tokens, so that the visual identity is consistent across all screens and can be updated in one place.

#### Acceptance Criteria

1. WHEN styling is applied, THE Application SHALL use NativeWind (Tailwind CSS for React Native) as the unified styling engine.

2. THE Application SHALL create `/theme/tokens.ts` defining all design tokens: colors, typography scales, spacing units, and breakpoints aligned to Tailwind conventions.

3. THE Theme file SHALL define a primary color palette: `primary-50`, `primary-100`, `primary-500`, `primary-600`, `primary-700`, `primary-900`, supporting both light and dark modes.

4. THE Theme file SHALL define semantic colors: `success` (green), `warning` (yellow), `error` (red), `info` (blue) with 50/100/500/600/700/900 shades.

5. THE Theme file SHALL define neutral colors: `gray-50`, `gray-100`, `gray-200`, `gray-400`, `gray-600`, `gray-700`, `gray-800`, `gray-900`.

6. THE Theme file SHALL define typography scales: heading sizes (h1-h6), body text (body-lg, body-md, body-sm), and caption sizes, each with font family, size, line height, and weight.

7. THE Theme file SHALL define spacing scale: `xs` (4px), `sm` (8px), `md` (16px), `lg` (24px), `xl` (32px), `2xl` (48px).

8. WHEN colors are displayed, THE Application SHALL apply theme colors using Tailwind utility classes (e.g., `bg-primary-500`, `text-gray-800`).

9. THE Theme file SHALL export a TypeScript interface describing the complete token structure for use in component props and type safety.

10. WHEN dark mode is needed in the future, THE Token structure SHALL support dark and light theme variants without requiring component changes.

---

### Requirement 6: Theme Configuration File and Export

**User Story:** As a developer, I want an exported theme configuration object that can be passed to Tailwind and components, so that theming is consistent and maintainable.

#### Acceptance Criteria

1. THE Application SHALL create `/theme/config.ts` that exports the Tailwind configuration object for NativeWind.

2. THE Config file SHALL extend the default Tailwind theme with the custom design tokens from `tokens.ts`.

3. THE Config file SHALL define and export all breakpoints: `xs`, `sm`, `md`, `lg`, `xl`.

4. THE Config file SHALL be referenced in `tailwind.config.js` (or equivalent Expo configuration) so NativeWind uses the custom tokens.

5. THE Config file SHALL export a `useTheme()` hook that provides theme values to any component that needs direct access to design tokens.

---

### Requirement 7: Centralized Colors and Semantic Naming

**User Story:** As a designer, I want color tokens named semantically (e.g., "error", "success") and organized hierarchically, so that I can quickly find and apply appropriate colors without confusion.

#### Acceptance Criteria

1. WHEN a color is needed, THE Theme tokens SHALL provide semantic names: `error`, `success`, `warning`, `info`, `neutral` with consistent shade naming.

2. WHEN an error message is displayed, THE Component SHALL use `text-error-600` or `bg-error-50` from the theme tokens.

3. WHEN a success confirmation is shown, THE Component SHALL use `text-success-600` or `bg-success-50` from the theme tokens.

4. THE Token file SHALL document the purpose of each semantic color (e.g., "error: for validation failures and alerts").

5. WHEN a new color is added, THE Token file SHALL maintain alphabetical or logical grouping for discoverability.

---

### Requirement 8: Drizzle ORM and SQLite Database Initialization

**User Story:** As a developer, I want a typed database layer using Drizzle ORM with SQLite, so that queries are type-safe and the database schema is version-controlled.

#### Acceptance Criteria

1. WHEN the application initializes, THE Application SHALL initialize the SQLite database using `expo-sqlite`.

2. THE Database layer SHALL use Drizzle ORM as the primary interface for all database operations.

3. WHEN database operations are performed, THE Application SHALL use connection pooling or a singleton database connection instance to avoid creating multiple connections.

4. THE Database layer SHALL include type definitions for all tables in `/database/schema.ts` or `/database/tables.ts`.

5. WHEN errors occur during database initialization, THE Application SHALL log errors to console and handle failures gracefully without crashing the app.

6. WHEN the database is first created, THE Application SHALL run all pending migrations in sequence to establish the initial schema.

---

### Requirement 9: Drizzle Migrations with Version Tracking

**User Story:** As a developer, I want version-controlled database migrations that track schema changes, so that the database can evolve safely and schema changes can be audited.

#### Acceptance Criteria

1. WHEN a new database table or column is needed, THE Developer SHALL create a migration file in `/database/migrations` with sequential numbering: `001_initial_schema.ts`, `002_add_products.ts`, etc.

2. EACH Migration file SHALL be a valid TypeScript file exporting an async function that takes the database connection and executes SQL or Drizzle operations.

3. THE Application SHALL maintain a `schema_version` table or metadata entry tracking the current migration version.

4. WHEN the application starts, THE Database layer SHALL check the current schema version and execute all pending migrations in sequence.

5. WHEN a migration is applied, THE Application SHALL log the migration name and timestamp to allow audit trail of schema changes.

6. IF a migration fails, THE Database layer SHALL log the failure, prevent application startup, and display an error message to the user.

7. EACH Migration file SHALL include comments explaining the schema changes and the business reason for the change.

8. THE Migrations SHALL be executable in forward sequence; each migration SHALL be independent and idempotent where possible.

---

### Requirement 10: Database Schema Scaffolding for Core Entities

**User Story:** As a developer, I want an initial database schema scaffolding for core business entities, so that future phases can build on a solid data model foundation.

#### Acceptance Criteria

1. WHEN the first migration runs, THE Database SHALL create a `users` table with columns: `id` (UUID primary key), `name`, `username_or_phone`, `password_hash`, `role` (owner/employee), `permissions` (JSON), `created_at`, `updated_at`.

2. WHEN the first migration runs, THE Database SHALL create a `products` table with columns: `id` (UUID), `name`, `sku`, `buying_price_cents`, `selling_price_cents`, `category`, `stock_quantity`, `reorder_level`, `created_at`, `updated_at`, `created_by_user_id`.

3. WHEN the first migration runs, THE Database SHALL create a `sales` table with columns: `id` (UUID), `sale_date`, `product_id`, `quantity_sold`, `selling_price_cents`, `total_cents`, `currency`, `created_by_user_id`, `created_at`.

4. WHEN the first migration runs, THE Database SHALL create an `inventory_movements` table with columns: `id` (UUID), `product_id`, `movement_type` (purchase/sale/adjustment), `quantity_change`, `created_by_user_id`, `created_at`, `notes`.

5. WHEN the first migration runs, THE Database SHALL create a `suppliers` table with columns: `id` (UUID), `name`, `contact_phone`, `email`, `address`, `created_at`, `updated_at`.

6. WHEN tables are created, THE Migration SHALL create appropriate indexes on `user_id`, `product_id`, and date columns for query performance.

7. WHEN tables are created, THE Migration SHALL add NOT NULL constraints, default values, and foreign key relationships where appropriate.

---

### Requirement 11: Offline-First Database Verification

**User Story:** As a user, I want the application to work completely offline, so that I can use all core features without an internet connection.

#### Acceptance Criteria

1. WHEN the application is used without internet connection, THE Database layer SHALL continue to operate normally and all CRUD operations SHALL work without network access.

2. WHEN data is created or updated offline, THE Changes SHALL be persisted to the local SQLite database immediately.

3. WHEN the application restarts after being offline, THE Data created offline SHALL be retained in the database.

4. THE Application SHALL NOT make any network requests during database operations or schema setup.

5. THE Database initialization and migration execution SHALL function completely offline without any external dependencies.

---

### Requirement 12: Responsive Design Foundation and Component Templates

**User Story:** As a developer, I want reusable component templates that follow the responsive design system, so that new screens can be built quickly with proper responsive behavior.

#### Acceptance Criteria

1. WHEN responsive layouts are needed, THE Application SHALL create `/components/layouts/ResponsiveContainer.tsx` that adapts padding and width based on the current breakpoint using the breakpointStore.

2. WHEN forms are displayed, THE Application SHALL create `/components/forms/ResponsiveForm.tsx` that arranges form fields in a single column on mobile and two columns on tablet using the breakpoint hook.

3. WHEN data is displayed in lists, THE Application SHALL create `/components/lists/ResponsiveList.tsx` that renders a simple list on mobile and a table on tablet based on the breakpoint.

4. WHEN navigation is provided, THE Application SHALL create `/components/navigation/BottomNavigation.tsx` for mobile (xs/sm breakpoints) and `/components/navigation/SideNavigation.tsx` for tablet (md+ breakpoints).

5. WHEN card-based layouts are used, THE Application SHALL create `/components/cards/ResponsiveCard.tsx` with responsive padding and spacing using the spacing tokens.

6. EACH Component template SHALL include TypeScript prop definitions and documentation comments.

7. WHEN components are tested on different screen sizes, THE Components SHALL maintain usability and proper alignment without horizontal scrolling on any supported screen size.

8. WHEN components use colors, fonts, or spacing, THE Components SHALL exclusively use values from the theme tokens (tokens.ts) via NativeWind utility classes.

---

## Design System Visual Identity Specification

### Color System

**Primary Palette** (Business-focused teal/green):
- `primary-50`: #E8F7F5
- `primary-100`: #C4EDE8
- `primary-500`: #14A085
- `primary-600`: #0F8470
- `primary-700`: #0A6B59
- `primary-900`: #052F28

**Semantic Colors**:
- `success`: Green (#10B981)
- `warning`: Amber (#F59E0B)
- `error`: Red (#EF4444)
- `info`: Blue (#3B82F6)

**Neutral Palette**:
- `gray-50`: #F9FAFB
- `gray-100`: #F3F4F6
- `gray-200`: #E5E7EB
- `gray-400`: #9CA3AF
- `gray-600`: #4B5563
- `gray-700`: #374151
- `gray-800`: #1F2937
- `gray-900`: #111827

### Typography System

**Heading Scales**:
- h1: 32px, weight 700, line-height 40px
- h2: 28px, weight 700, line-height 36px
- h3: 24px, weight 600, line-height 32px

**Body Text**:
- body-lg: 18px, weight 400, line-height 28px
- body-md: 16px, weight 400, line-height 24px
- body-sm: 14px, weight 400, line-height 20px

**Captions**:
- caption: 12px, weight 500, line-height 16px

**Font Family**: System fonts (Roboto on Android)

### Responsive Breakpoints

- `xs`: 0px (small phones)
- `sm`: 480px (standard phones)
- `md`: 768px (small tablets)
- `lg`: 1024px (large tablets)
- `xl`: 1280px (extra large tablets)

### Spacing Scale

- `xs`: 4px
- `sm`: 8px
- `md`: 16px
- `lg`: 24px
- `xl`: 32px
- `2xl`: 48px

---

## Acceptance Criteria Validation Checklist

Upon completion of Phase 1, verify:

- [ ] All 12 tasks have acceptance criteria tested and passing
- [ ] Folder structure exists with all required directories
- [ ] Splash screen displays and navigation flow works correctly
- [ ] Zustand breakpoint store updates on screen resize
- [ ] Zustand domain stores are created and functional
- [ ] Theme tokens and config exported and accessible
- [ ] NativeWind/Tailwind styling works with theme tokens
- [ ] SQLite database initializes without errors
- [ ] Drizzle ORM migrations execute in sequence
- [ ] Migration version tracking table created
- [ ] All responsive components render correctly on xs, sm, md, lg, xl breakpoints
- [ ] No network requests occur during initialization or database operations
- [ ] TypeScript compilation succeeds without errors
- [ ] All components use theme tokens exclusively (no hardcoded colors/spacing)
- [ ] Project builds successfully with EAS Build or local Expo CLI

