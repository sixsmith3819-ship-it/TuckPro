/**
 * Authentication Store
 * 
 * Zustand store managing authentication state and operations
 */

import { create } from 'zustand';
import { getDatabase } from '@/database';
import type { User, LoginCredentials, RegistrationData } from '@/types';

export interface AuthStoreState {
  currentUser: User | null;
  isAuthenticated: boolean;
  userRole: string | null;
  loginError: string | null;
  isLoading: boolean;
  
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegistrationData) => Promise<void>;
  logout: () => void;
  checkRegistrationState: () => Promise<boolean>;
  loadCurrentUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  currentUser: null,
  isAuthenticated: false,
  userRole: null,
  loginError: null,
  isLoading: false,

  /**
   * Login with credentials
   */
  login: async (credentials: LoginCredentials) => {
    set({ isLoading: true, loginError: null });
    try {
      const { username, password } = credentials;
      
      // TODO: Implement actual login logic with password hashing
      // For now, this is a placeholder
      console.log('[AUTH] Login attempt for:', username);
      
      // This will be implemented when we add authentication service
      set({ loginError: 'Login not yet implemented' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      set({ loginError: errorMessage });
      console.error('[AUTH] Login error:', errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Register new user (owner)
   */
  register: async (data: RegistrationData) => {
    set({ isLoading: true, loginError: null });
    try {
      const { name, username, password, confirmPassword } = data;
      
      // Validate passwords match
      if (password !== confirmPassword) {
        throw new Error('Passwords do not match');
      }
      
      // TODO: Implement actual registration with password hashing
      // For now, this is a placeholder
      console.log('[AUTH] Registration attempt for:', username);
      
      // This will be implemented when we add authentication service
      set({ loginError: 'Registration not yet implemented' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      set({ loginError: errorMessage });
      console.error('[AUTH] Registration error:', errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Logout current user
   */
  logout: () => {
    set({
      currentUser: null,
      isAuthenticated: false,
      userRole: null,
      loginError: null,
    });
    console.log('[AUTH] User logged out');
  },

  /**
   * Check if any users (business owner) exist
   */
  checkRegistrationState: async (): Promise<boolean> => {
    try {
      const db = getDatabase();
      // TODO: Query users table to check if owner exists
      // For now return false (no users)
      console.log('[AUTH] Checking registration state...');
      return false;
    } catch (error) {
      console.error('[AUTH] Error checking registration state:', error);
      return false;
    }
  },

  /**
   * Load current user from storage/database
   */
  loadCurrentUser: async () => {
    try {
      set({ isLoading: true });
      // TODO: Load persisted user session
      console.log('[AUTH] Loading current user...');
    } catch (error) {
      console.error('[AUTH] Error loading current user:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Clear error message
   */
  clearError: () => {
    set({ loginError: null });
  },
}));

export default useAuthStore;
