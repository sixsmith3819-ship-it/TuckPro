/**
 * User and authentication types
 */

export type UserRole = 'owner' | 'employee';

export interface User {
  id: string;
  name: string;
  username_or_phone: string;
  password_hash: string;
  role: UserRole;
  permissions?: Record<string, boolean>;
  created_at: string;
  updated_at: string;
}

export interface Permissions {
  canViewDashboard: boolean;
  canAddProducts: boolean;
  canEditProducts: boolean;
  canDeleteProducts: boolean;
  canViewProductPrices: boolean;
  canRecordSales: boolean;
  canDeleteSales: boolean;
  canReceiveStock: boolean;
  canPerformInventoryAdjustments: boolean;
  canViewFinancialReports: boolean;
  canViewProfit: boolean;
  canManageEmployees: boolean;
  canManageSettings: boolean;
  canAccessBackup: boolean;
  canViewActivityLogs: boolean;
}

export const DEFAULT_OWNER_PERMISSIONS: Permissions = {
  canViewDashboard: true,
  canAddProducts: true,
  canEditProducts: true,
  canDeleteProducts: true,
  canViewProductPrices: true,
  canRecordSales: true,
  canDeleteSales: true,
  canReceiveStock: true,
  canPerformInventoryAdjustments: true,
  canViewFinancialReports: true,
  canViewProfit: true,
  canManageEmployees: true,
  canManageSettings: true,
  canAccessBackup: true,
  canViewActivityLogs: true,
};

export const DEFAULT_EMPLOYEE_PERMISSIONS: Permissions = {
  canViewDashboard: true,
  canAddProducts: false,
  canEditProducts: false,
  canDeleteProducts: false,
  canViewProductPrices: true,
  canRecordSales: true,
  canDeleteSales: false,
  canReceiveStock: true,
  canPerformInventoryAdjustments: false,
  canViewFinancialReports: false,
  canViewProfit: false,
  canManageEmployees: false,
  canManageSettings: false,
  canAccessBackup: false,
  canViewActivityLogs: false,
};

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegistrationData {
  name: string;
  username: string;
  password: string;
  confirmPassword: string;
}
