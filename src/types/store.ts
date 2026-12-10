/**
 * Zustand store state interfaces
 */

import type { User, Permissions } from './user';
import type { Product } from './product';
import type { Sale } from './sales';
import type { InventoryMovement } from './inventory';

export interface AuthStoreState {
  currentUser: User | null;
  isAuthenticated: boolean;
  userRole: string | null;
  loginError: string | null;
  isLoading: boolean;
  
  login: (username: string, password: string) => Promise<void>;
  register: (name: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  checkRegistrationState: () => Promise<boolean>;
  loadCurrentUser: () => Promise<void>;
}

export interface ProductStoreState {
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

export interface InventoryStoreState {
  movements: InventoryMovement[];
  lowStockItems: Product[];
  isLoading: boolean;
  error: string | null;
  
  loadMovements: () => Promise<void>;
  addMovement: (movement: InventoryMovement) => Promise<void>;
  getLowStockItems: () => Product[];
  reset: () => void;
}

export interface BreakpointStoreState {
  currentWidth: number;
  currentBreakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
  
  updateDimensions: (width: number) => void;
  setBreakpoint: (width: number) => void;
}
