/**
 * Supplier types
 */

export interface Supplier {
  id: string;
  name: string;
  contact_phone?: string;
  email?: string;
  address?: string;
  created_at: string;
  updated_at: string;
}

export interface SupplierFormData {
  name: string;
  contact_phone?: string;
  email?: string;
  address?: string;
}
