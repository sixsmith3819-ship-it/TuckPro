# Phase 4: Inventory Management — LOCKED ✅

**Locked**: Phase 4 specification is locked and execution has begun.

**Spec files**:
- `.kiro/specs/phase-4-inventory-management/requirements.md`
- `.kiro/specs/phase-4-inventory-management/design.md`
- `.kiro/specs/phase-4-inventory-management/tasks.md`

**13 Tasks across 4 Waves**:
- Wave 1: TASK-001, TASK-002, TASK-003 (DB queries + core services)
- Wave 2: TASK-004, TASK-005, TASK-006 (Zustand stores + supporting services)
- Wave 3: TASK-007 through TASK-011 (UI screens)
- Wave 4: TASK-012, TASK-013 (Barcode scanner + CSV import + tests)

**Key notes for implementation**:
- `src/stores/inventoryStore.ts` EXISTS — replace/extend with Phase 4 version
- `src/database/queries/product.queries.ts` EXISTS — extend with Phase 4 queries
- `src/database/queries/stock.queries.ts` EXISTS — extend with Phase 4 queries
- Do NOT break existing imports from other stores/screens
- All monetary amounts: integer minor units (cents)
- All operations: offline-only, no network calls
- All mutations: create audit_log entry
- business_id on every query (multi-tenancy)
