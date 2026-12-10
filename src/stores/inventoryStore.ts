/**
 * Inventory Store
 * 
 * Zustand store managing inventory state and operations
 */

import { create } from 'zustand';
import { getDatabase } from '@/database';
import type { InventoryMovement, InventoryMovementFormData, Product } from '@/types';

export interface InventoryStoreState {
  movements: InventoryMovement[];
  lowStockItems: Product[];
  isLoading: boolean;
  error: string | null;
  
  loadMovements: () => Promise<void>;
  addMovement: (data: InventoryMovementFormData) => Promise<void>;
  getLowStockItems: () => Product[];
  reset: () => void;
}

export const useInventoryStore = create<InventoryStoreState>((set, get) => ({
  movements: [],
  lowStockItems: [],
  isLoading: false,
  error: null,

  /**
   * Load all inventory movements
   */
  loadMovements: async () => {
    set({ isLoading: true, error: null });
    try {
      const db = getDatabase();
      // TODO: Implement actual database query
      console.log('[INVENTORY] Loading inventory movements...');
      
      // Placeholder: set empty array for now
      set({ movements: [] });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load inventory movements';
      set({ error: errorMessage });
      console.error('[INVENTORY] Error loading movements:', errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Record inventory movement (purchase, sale, adjustment)
   */
  addMovement: async (data: InventoryMovementFormData) => {
    set({ isLoading: true, error: null });
    try {
      const db = getDatabase();
      // TODO: Implement actual database insert
      console.log('[INVENTORY] Recording movement:', data.movement_type, 'quantity:', data.quantity_change);
      
      // Placeholder: will be implemented with database integration
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to record movement';
      set({ error: errorMessage });
      console.error('[INVENTORY] Error recording movement:', errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Get products with low stock (below reorder level)
   */
  getLowStockItems: (): Product[] => {
    // TODO: Filter products from productStore where stock_quantity < reorder_level
    console.log('[INVENTORY] Getting low stock items...');
    return [];
  },

  /**
   * Reset store to initial state
   */
  reset: () => {
    set({
      movements: [],
      lowStockItems: [],
      isLoading: false,
      error: null,
    });
  },
}));

export default useInventoryStore;
