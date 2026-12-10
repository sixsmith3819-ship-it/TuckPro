/**
 * Navigation route names and constants
 */

export const ROUTES = {
  // Auth flows
  SPLASH: 'Splash',
  REGISTRATION: 'Registration',
  LOGIN: 'Login',
  
  // Main app
  DASHBOARD: 'Dashboard',
  PRODUCTS: 'Products',
  SALES: 'Sales',
  INVENTORY: 'Inventory',
  SUPPLIERS: 'Suppliers',
  REPORTS: 'Reports',
  SETTINGS: 'Settings',
  
  // Modal screens
  ADD_PRODUCT: 'AddProduct',
  EDIT_PRODUCT: 'EditProduct',
  ADD_SALE: 'AddSale',
  ADD_INVENTORY: 'AddInventory',
  
  // Settings
  ACCOUNT: 'Account',
  BUSINESS_PROFILE: 'BusinessProfile',
  BACKUP: 'Backup',
  ABOUT: 'About',
} as const;

export type Route = typeof ROUTES[keyof typeof ROUTES];

export const AUTH_STACK = 'AuthStack';
export const APP_STACK = 'AppStack';
export const SPLASH_STACK = 'SplashStack';

export const NAVIGATION_OPTIONS = {
  headerShown: false,
  animationEnabled: true,
} as const;
