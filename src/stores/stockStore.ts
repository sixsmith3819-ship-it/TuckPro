/**
 * Stock Store - Phase 4
 *
 * Manages stock movements, receiving, adjustments, and low-stock alerts.
 * Distinct from inventoryStore: this store owns runtime stock-flow state
 * while inventoryStore owns the product catalogue and dashboard.
 */

import { create } from 'zustand';
import * as stockService from '@/services/stockService';
import * as alertService from '@/services/alertService';
import * as invQ from '@/database/queries/inventory.queries';
import { getDatabase } from '@/database';
import type {
  StockReceivingFormData,
  StockAdjustmentFormData,
  LowStockAlert,
} from '@/types/inventory';

// ============================================================================
// STATE INTERFACE
// ============================================================================

export interface StockStoreState {
  /** Movements for the currently viewed product */
  movements: any[];

  /** Recent movements across the whole business */
  recentMovements: any[];

  lowStockAlerts: LowStockAlert[];
  outOfStockAlerts: LowStockAlert[];
  alertCount: number;

  isLoading: boolean;
  error: string | null;

  // Actions
  loadStockMovements: (productId: string) => Promise<void>;
  loadRecentMovements: (businessId: string) => Promise<void>;

  receiveStock: (
    businessId: string,
    userId: string,
    data: StockReceivingFormData
  ) => Promise<void>;
  adjustStock: (
    businessId: string,
    userId: string,
    data: StockAdjustmentFormData
  ) => Promise<void>;

  loadLowStockAlerts: (businessId: string) => Promise<void>;

  reset: () => void;
}

// ============================================================================
// INITIAL STATE
// ============================================================================

const INITIAL_STATE = {
  movements: [] as any[],
  recentMovements: [] as any[],
  lowStockAlerts: [] as LowStockAlert[],
  outOfStockAlerts: [] as LowStockAlert[],
  alertCount: 0,
  isLoading: false,
  error: null,
};

// ============================================================================
// STORE
// ============================================================================

export const useStockStore = create<StockStoreState>((set, get) => ({
  ...INITIAL_STATE,

  // --------------------------------------------------------------------------
  // MOVEMENT HISTORY — single product
  // --------------------------------------------------------------------------

  loadStockMovements: async (productId: string) => {
    set({ isLoading: true, error: null });
    try {
      const movements = await stockService.getStockMovementHistory(productId);
      set({ movements });
      console.log(
        `[STOCK] Loaded ${movements.length} movements for product ${productId}`
      );
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Failed to load stock movements';
      set({ error: msg });
      console.error('[STOCK] loadStockMovements:', msg);
    } finally {
      set({ isLoading: false });
    }
  },

  // --------------------------------------------------------------------------
  // RECENT MOVEMENTS — business-wide
  // --------------------------------------------------------------------------

  loadRecentMovements: async (businessId: string) => {
    set({ isLoading: true, error: null });
    try {
      const db = getDatabase();
      const recentMovements = await invQ.getRecentStockMovementsForBusiness(
        db,
        businessId,
        20
      );
      set({ recentMovements });
      console.log(
        `[STOCK] Loaded ${recentMovements.length} recent business movements`
      );
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Failed to load recent movements';
      set({ error: msg });
      console.error('[STOCK] loadRecentMovements:', msg);
    } finally {
      set({ isLoading: false });
    }
  },

  // --------------------------------------------------------------------------
  // RECEIVE STOCK
  // --------------------------------------------------------------------------

  receiveStock: async (
    businessId: string,
    userId: string,
    data: StockReceivingFormData
  ) => {
    set({ isLoading: true, error: null });
    try {
      await stockService.receiveStock(businessId, userId, data);

      // Refresh alerts and recent movements in parallel (non-fatal if they fail)
      await Promise.all([
        get().loadLowStockAlerts(businessId).catch(() => {}),
        get().loadRecentMovements(businessId).catch(() => {}),
      ]);

      console.log(
        `[STOCK] Stock received for product ${data.product_id}: +${data.quantity_received}`
      );
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Failed to receive stock';
      set({ error: msg });
      console.error('[STOCK] receiveStock:', msg);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  // --------------------------------------------------------------------------
  // ADJUST STOCK
  // --------------------------------------------------------------------------

  adjustStock: async (
    businessId: string,
    userId: string,
    data: StockAdjustmentFormData
  ) => {
    set({ isLoading: true, error: null });
    try {
      await stockService.adjustStock(businessId, userId, data);

      await Promise.all([
        get().loadLowStockAlerts(businessId).catch(() => {}),
        get().loadRecentMovements(businessId).catch(() => {}),
      ]);

      console.log(
        `[STOCK] Stock adjusted for product ${data.product_id}: new qty ${data.new_quantity}`
      );
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Failed to adjust stock';
      set({ error: msg });
      console.error('[STOCK] adjustStock:', msg);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  // --------------------------------------------------------------------------
  // LOW-STOCK ALERTS
  // --------------------------------------------------------------------------

  loadLowStockAlerts: async (businessId: string) => {
    set({ isLoading: true, error: null });
    try {
      const allAlerts = await alertService.checkLowStockAlerts(businessId);

      const outOfStockAlerts = allAlerts.filter((a) => a.severity === 'critical');
      const lowStockAlerts = allAlerts.filter((a) => a.severity !== 'critical');

      set({
        lowStockAlerts,
        outOfStockAlerts,
        alertCount: allAlerts.length,
      });

      console.log(
        `[STOCK] Alerts: ${outOfStockAlerts.length} out-of-stock, ` +
          `${lowStockAlerts.length} low-stock`
      );
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Failed to load low-stock alerts';
      set({ error: msg });
      console.error('[STOCK] loadLowStockAlerts:', msg);
    } finally {
      set({ isLoading: false });
    }
  },

  // --------------------------------------------------------------------------
  // RESET
  // --------------------------------------------------------------------------

  reset: () => {
    set({ ...INITIAL_STATE });
  },
}));

export default useStockStore;
