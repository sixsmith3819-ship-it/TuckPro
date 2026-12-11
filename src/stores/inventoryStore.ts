/**
 * Inventory Store - Phase 4
 *
 * Replaces the Phase 1/2 stub entirely.
 *
 * Manages:
 *   - Dashboard metrics
 *   - Paginated, filtered product list
 *   - Product detail
 *   - Category list
 *   - Search & filter state
 *   - CRUD actions (create / update / archive / delete)
 *   - Legacy compatibility shims for Phase 1/2 callers
 */

import { getDatabase } from '@/database';
import * as catQ from '@/database/queries/category.queries';
import * as invQ from '@/database/queries/inventory.queries';
import type { Category, Product } from '@/database/types';
import * as categoryService from '@/services/categoryService';
import * as productService from '@/services/productService';
import type {
    DashboardMetrics,
    ProductFilters,
    ProductFormData,
    ProductUpdateData,
} from '@/types/inventory';
import { create } from 'zustand';

// ============================================================================
// STATE INTERFACE
// ============================================================================

export interface InventoryStoreState {
  // ----- Dashboard -----
  dashboardMetrics: DashboardMetrics | null;

  // ----- Product list -----
  products: Product[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;

  // ----- Detail -----
  selectedProduct: Product | null;

  // ----- Categories -----
  categories: Category[];

  // ----- Search & filters -----
  searchQuery: string;
  filters: {
    categoryId: string | null;
    stockStatus: 'all' | 'in_stock' | 'low_stock' | 'out_of_stock';
    currency: 'all' | 'USD' | 'ZWG';
    isActive: boolean;
    sortBy: string;
  };

  // ----- UI -----
  isLoading: boolean;
  error: string | null;

  // ----- Actions -----
  loadDashboardMetrics: (businessId: string) => Promise<void>;
  loadProducts: (businessId: string, page?: number) => Promise<void>;
  loadProductDetails: (productId: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setFilters: (filters: Partial<InventoryStoreState['filters']>) => void;
  setPage: (page: number) => void;

  createProduct: (
    businessId: string,
    userId: string,
    data: ProductFormData
  ) => Promise<string>;
  updateProduct: (
    productId: string,
    userId: string,
    updates: ProductUpdateData
  ) => Promise<void>;
  archiveProduct: (productId: string, userId: string) => Promise<void>;
  deleteProduct: (productId: string, userId: string) => Promise<void>;

  loadCategories: (businessId: string) => Promise<void>;
  createCategory: (
    businessId: string,
    userId: string,
    name: string,
    description?: string
  ) => Promise<string>;

  reset: () => void;

  // ----- Legacy compatibility (Phase 1/2 shims) -----
  // These members keep existing callers compiling. They are no-ops or
  // simple stubs and will be removed in a future phase.
  movements: any[];
  lowStockItems: Product[];
  loadMovements: (businessId: string) => Promise<void>;
  addMovement: (data: any) => Promise<any>;
  getProductMovements: (businessId: string, productId: string) => Promise<any[]>;
  getMovementsByType: (businessId: string, movementType: string) => Promise<any[]>;
  getLowStockItems: (businessId: string) => Promise<void>;
  generateInventoryReport: (businessId: string) => Promise<Record<string, number>>;
}

// ============================================================================
// INITIAL STATE SHAPE
// ============================================================================

const DEFAULT_FILTERS: InventoryStoreState['filters'] = {
  categoryId: null,
  stockStatus: 'all',
  currency: 'all',
  isActive: true,
  sortBy: 'name_asc',
};

const INITIAL_STATE = {
  dashboardMetrics: null,
  products: [] as Product[],
  totalCount: 0,
  currentPage: 1,
  pageSize: 20,
  totalPages: 1,
  selectedProduct: null,
  categories: [] as Category[],
  searchQuery: '',
  filters: { ...DEFAULT_FILTERS },
  isLoading: false,
  error: null,
  // Legacy
  movements: [] as any[],
  lowStockItems: [] as Product[],
};

// ============================================================================
// STORE
// ============================================================================

export const useInventoryStore = create<InventoryStoreState>((set, get) => ({
  ...INITIAL_STATE,

  // --------------------------------------------------------------------------
  // DASHBOARD
  // --------------------------------------------------------------------------

  loadDashboardMetrics: async (businessId: string) => {
    set({ isLoading: true, error: null });
    try {
      const db = getDatabase();
      const raw = await invQ.getDashboardMetrics(db, businessId);
      const metrics: DashboardMetrics = {
        totalProducts: raw.totalProducts,
        totalStockUnits: raw.totalStockUnits,
        lowStockCount: raw.lowStockCount,
        outOfStockCount: raw.outOfStockCount,
        stockValue: raw.stockValue,
      };
      set({ dashboardMetrics: metrics });
      console.log('[INVENTORY] Dashboard metrics loaded');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load dashboard metrics';
      set({ error: msg });
      console.error('[INVENTORY] loadDashboardMetrics:', msg);
    } finally {
      set({ isLoading: false });
    }
  },

  // --------------------------------------------------------------------------
  // PRODUCT LIST
  // --------------------------------------------------------------------------

  loadProducts: async (businessId: string, page?: number) => {
    set({ isLoading: true, error: null });
    try {
      const state = get();
      const targetPage = page ?? state.currentPage;

      const filters: ProductFilters = {
        categoryId: state.filters.categoryId,
        stockStatus: state.filters.stockStatus,
        currency: state.filters.currency,
        isActive: state.filters.isActive,
        sortBy: state.filters.sortBy,
        searchQuery: state.searchQuery,
      };

      const db = getDatabase();
      const result = await invQ.getProductsPaginated(
        db,
        businessId,
        filters,
        targetPage,
        state.pageSize
      );

      set({
        products: result.items as Product[],
        totalCount: result.total,
        currentPage: result.page,
        totalPages: result.totalPages,
      });

      console.log(
        `[INVENTORY] Loaded ${result.items.length} products (page ${result.page}/${result.totalPages})`
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load products';
      set({ error: msg });
      console.error('[INVENTORY] loadProducts:', msg);
    } finally {
      set({ isLoading: false });
    }
  },

  // --------------------------------------------------------------------------
  // PRODUCT DETAIL
  // --------------------------------------------------------------------------

  loadProductDetails: async (productId: string) => {
    set({ isLoading: true, error: null });
    try {
      const db = getDatabase();
      const product = await invQ.getProductById(db, productId);
      set({ selectedProduct: product });
      console.log('[INVENTORY] Loaded product details:', productId);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load product details';
      set({ error: msg });
      console.error('[INVENTORY] loadProductDetails:', msg);
    } finally {
      set({ isLoading: false });
    }
  },

  // --------------------------------------------------------------------------
  // SEARCH & FILTER CONTROLS
  // --------------------------------------------------------------------------

  setSearchQuery: (query: string) => {
    set({ searchQuery: query, currentPage: 1 });
  },

  setFilters: (updates: Partial<InventoryStoreState['filters']>) => {
    set((state) => ({
      filters: { ...state.filters, ...updates },
      currentPage: 1,
    }));
  },

  setPage: (page: number) => {
    set({ currentPage: page });
  },

  // --------------------------------------------------------------------------
  // PRODUCT MUTATIONS
  // --------------------------------------------------------------------------

  createProduct: async (
    businessId: string,
    userId: string,
    data: ProductFormData
  ): Promise<string> => {
    set({ isLoading: true, error: null });
    try {
      const productId = await productService.createProduct(businessId, userId, data);

      // Refresh metrics; don't await to unblock UI faster
      get().loadDashboardMetrics(businessId).catch(() => {});

      console.log('[INVENTORY] Product created:', productId);
      return productId;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create product';
      set({ error: msg });
      console.error('[INVENTORY] createProduct:', msg);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  updateProduct: async (
    productId: string,
    userId: string,
    updates: ProductUpdateData
  ): Promise<void> => {
    set({ isLoading: true, error: null });
    try {
      await productService.updateProduct(productId, userId, updates);

      // Refresh selectedProduct if it is the one we just updated.
      const { selectedProduct } = get();
      if (selectedProduct?.id === productId) {
        await get().loadProductDetails(productId);
      }

      console.log('[INVENTORY] Product updated:', productId);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to update product';
      set({ error: msg });
      console.error('[INVENTORY] updateProduct:', msg);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  archiveProduct: async (productId: string, userId: string): Promise<void> => {
    set({ isLoading: true, error: null });
    try {
      await productService.archiveProduct(productId, userId);

      // Determine businessId from selected product or the first loaded product.
      const { selectedProduct, products } = get();
      const businessId =
        selectedProduct?.business_id ?? products[0]?.business_id ?? '';

      if (businessId) {
        await get().loadProducts(businessId);
      }

      // Clear selectedProduct if it was the archived one.
      if (selectedProduct?.id === productId) {
        set({ selectedProduct: null });
      }

      console.log('[INVENTORY] Product archived:', productId);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to archive product';
      set({ error: msg });
      console.error('[INVENTORY] archiveProduct:', msg);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  deleteProduct: async (productId: string, userId: string): Promise<void> => {
    set({ isLoading: true, error: null });
    try {
      await productService.deleteProduct(productId, userId);

      const { selectedProduct, products } = get();
      const businessId =
        selectedProduct?.business_id ?? products[0]?.business_id ?? '';

      if (businessId) {
        await get().loadProducts(businessId);
      }

      if (selectedProduct?.id === productId) {
        set({ selectedProduct: null });
      }

      console.log('[INVENTORY] Product deleted:', productId);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to delete product';
      set({ error: msg });
      console.error('[INVENTORY] deleteProduct:', msg);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  // --------------------------------------------------------------------------
  // CATEGORIES
  // --------------------------------------------------------------------------

  loadCategories: async (businessId: string) => {
    set({ isLoading: true, error: null });
    try {
      const db = getDatabase();
      const cats = await catQ.getCategories(db, businessId);
      set({ categories: cats as Category[] });
      console.log('[INVENTORY] Loaded', cats.length, 'categories');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load categories';
      set({ error: msg });
      console.error('[INVENTORY] loadCategories:', msg);
    } finally {
      set({ isLoading: false });
    }
  },

  createCategory: async (
    businessId: string,
    userId: string,
    name: string,
    description?: string
  ): Promise<string> => {
    set({ isLoading: true, error: null });
    try {
      const categoryId = await categoryService.createCategory(
        businessId,
        userId,
        name,
        description
      );

      // Reload categories list
      await get().loadCategories(businessId);

      console.log('[INVENTORY] Category created:', categoryId);
      return categoryId;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create category';
      set({ error: msg });
      console.error('[INVENTORY] createCategory:', msg);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  // --------------------------------------------------------------------------
  // RESET
  // --------------------------------------------------------------------------

  reset: () => {
    set({ ...INITIAL_STATE, filters: { ...DEFAULT_FILTERS } });
  },

  // --------------------------------------------------------------------------
  // LEGACY SHIMS — Phase 1/2 compatibility
  // --------------------------------------------------------------------------

  loadMovements: async (_businessId: string) => {
    console.warn(
      '[INVENTORY] loadMovements is deprecated. Use useStockStore().loadRecentMovements instead.'
    );
  },

  addMovement: async (_data: any): Promise<any> => {
    console.warn(
      '[INVENTORY] addMovement is deprecated. Use useStockStore().receiveStock or adjustStock instead.'
    );
    return null;
  },

  getProductMovements: async (
    _businessId: string,
    _productId: string
  ): Promise<any[]> => {
    console.warn(
      '[INVENTORY] getProductMovements is deprecated. Use useStockStore().loadStockMovements instead.'
    );
    return [];
  },

  getMovementsByType: async (
    _businessId: string,
    _movementType: string
  ): Promise<any[]> => {
    console.warn(
      '[INVENTORY] getMovementsByType is deprecated. Use stockService directly.'
    );
    return [];
  },

  getLowStockItems: async (_businessId: string) => {
    console.warn(
      '[INVENTORY] getLowStockItems is deprecated. Use useStockStore().loadLowStockAlerts instead.'
    );
  },

  generateInventoryReport: async (
    businessId: string
  ): Promise<Record<string, number>> => {
    console.warn(
      '[INVENTORY] generateInventoryReport is deprecated. Use invQ.getDashboardMetrics instead.'
    );
    try {
      const db = getDatabase();
      const products = await invQ.getProductsPaginated(db, businessId, {}, 1, 1000);
      const report: Record<string, number> = {};
      for (const p of products.items as any[]) {
        const key = p.category_id ?? 'uncategorized';
        report[key] = (report[key] ?? 0) + p.quantity;
      }
      return report;
    } catch {
      return {};
    }
  },
}));

export default useInventoryStore;
