/**
 * Product Store
 * 
 * Zustand store managing product state and operations
 */

import { create } from 'zustand';
import { getDatabase } from '@/database';
import type { Product, ProductFormData } from '@/types';

export interface ProductStoreState {
  products: Product[];
  selectedProduct: Product | null;
  formData: Partial<ProductFormData>;
  isLoading: boolean;
  error: string | null;
  
  loadProducts: () => Promise<void>;
  addProduct: (data: ProductFormData) => Promise<void>;
  updateProduct: (id: string, updates: Partial<ProductFormData>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  setSelectedProduct: (product: Product | null) => void;
  setFormData: (data: Partial<ProductFormData>) => void;
  clearFormData: () => void;
  reset: () => void;
}

export const useProductStore = create<ProductStoreState>((set, get) => ({
  products: [],
  selectedProduct: null,
  formData: {},
  isLoading: false,
  error: null,

  /**
   * Load all products from database
   */
  loadProducts: async () => {
    set({ isLoading: true, error: null });
    try {
      const db = getDatabase();
      // TODO: Implement actual database query
      console.log('[PRODUCTS] Loading products...');
      
      // Placeholder: set empty array for now
      set({ products: [] });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load products';
      set({ error: errorMessage });
      console.error('[PRODUCTS] Error loading products:', errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Add new product
   */
  addProduct: async (data: ProductFormData) => {
    set({ isLoading: true, error: null });
    try {
      const db = getDatabase();
      // TODO: Implement actual database insert
      console.log('[PRODUCTS] Adding product:', data.name);
      
      // Placeholder: will be implemented with database integration
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to add product';
      set({ error: errorMessage });
      console.error('[PRODUCTS] Error adding product:', errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Update existing product
   */
  updateProduct: async (id: string, updates: Partial<ProductFormData>) => {
    set({ isLoading: true, error: null });
    try {
      const db = getDatabase();
      // TODO: Implement actual database update
      console.log('[PRODUCTS] Updating product:', id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update product';
      set({ error: errorMessage });
      console.error('[PRODUCTS] Error updating product:', errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Delete product
   */
  deleteProduct: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const db = getDatabase();
      // TODO: Implement actual database delete
      console.log('[PRODUCTS] Deleting product:', id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete product';
      set({ error: errorMessage });
      console.error('[PRODUCTS] Error deleting product:', errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Set selected product
   */
  setSelectedProduct: (product: Product | null) => {
    set({ selectedProduct: product });
    if (product) {
      set({ formData: product });
    }
  },

  /**
   * Update form data
   */
  setFormData: (data: Partial<ProductFormData>) => {
    set((state) => ({
      formData: { ...state.formData, ...data },
    }));
  },

  /**
   * Clear form data
   */
  clearFormData: () => {
    set({ formData: {} });
  },

  /**
   * Reset store to initial state
   */
  reset: () => {
    set({
      products: [],
      selectedProduct: null,
      formData: {},
      isLoading: false,
      error: null,
    });
  },
}));

export default useProductStore;
