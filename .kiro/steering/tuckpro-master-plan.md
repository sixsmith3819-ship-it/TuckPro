---
inclusion: auto
name: tuckpro-master-plan
description: Master project plan for TuckPro Business Manager - reference this to stay in scope
---

# TUCKPRO BUSINESS MANAGER - MASTER PROJECT PLAN

## Project Overview

**TuckPro Business Manager** is an offline-first business management application for tuckshops, small retail shops, and informal businesses on Android smartphones and tablets.

- **Platform**: Android Smartphones and Tablets
- **Connectivity**: 100% Offline
- **Database**: SQLite
- **Backend**: No Cloud Backend
- **Users**: One Business Owner and One Employee per device
- **Architecture**: Local-First Application

---

## PART 1: FIXED TECHNOLOGY STACK (DO NOT REPLACE)

| Technology | Purpose |
|-----------|---------|
| React Native | Mobile application development |
| Expo | Development framework |
| TypeScript | Programming language |
| Expo SQLite | Local database |
| Drizzle ORM | Database management |
| Zustand | State management |
| NativeWind | Styling |
| Expo Camera | Barcode scanning |
| Expo Notifications | Local notifications |
| React Hook Form | Form management |
| Zod | Data validation |
| Victory Native | Charts and reports |
| Expo FileSystem | Local file management and backups |
| Expo SecureStore | Secure storage of sensitive credentials |
| EAS Build | Android application builds |

### Mandatory Restrictions (ENFORCE)

**DO NOT introduce:**
- Supabase
- Firebase
- Cloud databases
- Online authentication
- Mandatory cloud synchronisation
- External APIs
- Internet-dependent business operations

**The application must operate independently of internet connectivity.**

---

## PART 2: CORE FUNCTIONALITY REQUIREMENTS

### A. Essential Features

Users must be able to:
1. Monitor daily business sales
2. Register and manage products
3. Manage inventory and stock quantities
4. Record new stock purchases
5. Manage suppliers
6. Monitor business expenses
7. Calculate sales and estimated profits
8. Receive low-stock notifications
9. Generate business reports
10. Maintain complete business transaction records
11. Monitor employee activities
12. Manage employee permissions

### B. MANDATORY OFFLINE REQUIREMENT

**EVERY CORE FUNCTIONALITY MUST WORK WITHOUT INTERNET ACCESS.**

The following operations MUST work offline:
- Open and navigate the application
- Register the initial business owner
- Log in and log out
- Switch between owner and employee accounts
- Add, edit and manage products
- Record sales
- Deduct stock after sales
- Add new stock
- Record expenses
- Generate receipts
- Generate reports
- Calculate profits
- Search inventory
- Scan barcodes using device camera
- Display low-stock alerts
- Manage employee permissions
- Record employee activities
- Back up and restore business data locally

**NEVER introduce cloud services or internet-dependent business operations.**

---

## PART 3: MOBILE AND TABLET RESPONSIVENESS (MANDATORY)

TuckPro must be fully responsive across Android smartphones and tablets.

### Smartphone Layout (Smaller Screens)
- Compact layout
- Bottom navigation where appropriate
- Vertically arranged cards
- Collapsible sections
- Large, comfortable touch targets
- Mobile-friendly forms
- Avoid horizontal scrolling
- Keep important actions accessible

### Tablet Layout (Larger Screens)
- Wider dashboard layouts
- Two-column or multi-column arrangements
- Side navigation where suitable
- More information displayed simultaneously
- Wider data tables
- Forms and lists side by side
- Effective use of screen space
- Support landscape and portrait orientations

### Responsive Requirements
- Implement using reusable components and responsive breakpoints
- Test on: small smartphones, standard smartphones, large smartphones, small tablets, large tablets
- Maintain consistent branding and functionality across all sizes
- Every feature remains accessible regardless of device size

---

## PART 4: TWO-USER ACCESS AND PERMISSIONS

### Business Owner
**Full control administrator. Can:**
- Access all dashboard information
- Add and edit products
- Manage inventory
- Record stock purchases
- Manage suppliers
- Record sales
- View all sales transactions
- Manage expenses
- View profit and loss reports
- Generate business reports
- Manage employee accounts
- Create and change employee permissions
- View employee activities
- Perform stock adjustments
- Access backup and restoration
- Configure business settings
- Manage business profile

**Exclusive access to sensitive administrative functions.**

### Employee
**Permissioned user. Created and configured by owner.**

#### Default Allowed Permissions
- Access sales interface
- Record customer purchases
- Generate receipts
- View available products
- Search inventory
- View product selling prices
- Receive stock (when authorized)
- View assigned inventory information

#### Default Denied Permissions
- Delete products
- Change product buying prices
- Change selling prices
- View sensitive financial reports
- View total business profit
- Delete sales records
- Perform unrestricted stock adjustments
- Manage business settings
- Create another employee account
- Access backup and restoration
- Change owner account

**Owner must be able to enable/disable individual permissions.**

### Authentication Requirements
- Separate owner and employee accounts
- Individual usernames or phone numbers
- Separate passwords
- Secure password hashing
- Persistent local sessions
- Logout functionality
- Account switching
- Automatic session protection
- Role-based access control
- **CRITICAL**: Every important operation must record the user responsible (audit logs)

**IMPORTANT**: Never rely only on hiding buttons to enforce permissions. Validate permissions inside the service and database operation layers.

---

## PART 5: ARCHITECTURE REQUIREMENTS

### Module Structure
Organize the application into:
- Screens
- Components
- Navigation
- Database
- Database migrations
- Services
- Hooks
- Stores
- Types
- Utilities
- Validation schemas
- Constants
- Assets

### Data Management
- Use SQLite as the single source of truth
- Use UUIDs for primary identifiers
- Use database transactions for sales, inventory updates, and purchases
- Maintain complete stock movement history
- Maintain audit logs for important activities
- Store monetary amounts using integer minor units (cents)
- Support USD and ZWG currencies (currency recorded per transaction)
- Isolate each business using business IDs
- Include user IDs on transactions (audit trail)

---

## PART 6: DATA PROTECTION REQUIREMENTS

The application must:
- Preserve records when closed
- Include database migrations
- Prevent accidental duplicate transactions
- Provide local backup and restoration
- Maintain audit logs
- Protect sensitive information
- Handle database errors safely
- Prevent unauthorized access
- Preserve transaction history

---

## PART 7: DEVELOPMENT PHASES PROCESS

### Rules
- **Never implement all phases simultaneously**
- Only implement the phase explicitly provided
- Inspect existing project before writing code
- Reuse existing working components
- Do not unnecessarily recreate or delete files
- Do not break previously implemented functionality
- Install only necessary dependencies
- Test all new functionality
- Test responsiveness on different screen sizes
- Test important functionality without internet
- Fix errors before declaring phase complete
- Do not use placeholder functionality

### Phase Completion Checklist
At the end of each phase:
- [ ] Summarize what was implemented
- [ ] List files created or modified
- [ ] Explain how to test features
- [ ] Identify outstanding issues
- [ ] Confirm acceptance criteria
- [ ] Update PROJECT_PROGRESS.md
- [ ] STOP and wait for next phase

---

## PART 8: LONG-TERM VISION

- Design as scalable commercial application (support thousands of tuckshops)
- Initial version: one owner + one employee per device
- **Structure database and architecture for future multi-device functionality**
- Do not introduce mandatory cloud functionality
- Final application must be: stable, secure, responsive, fully offline

---

## SCOPE ENFORCEMENT

This master plan is the source of truth. Before implementing any feature:
1. Verify it aligns with this plan
2. Check technology restrictions
3. Confirm offline-first capability
4. Validate permission model
5. Ensure responsive design approach
6. Confirm no cloud dependencies

**When in doubt, reference this document.**
