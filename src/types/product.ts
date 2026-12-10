/**
 * Product and inventory types
 */

export interface Product {
  id: string;
  name: string;
  sku: string;
  buying_price_cents: number;
  selling_price_cents: number;
  category?: string;
  stock_quantity: number;
  reorder_level: number;
  created_at: string;
  updated_at: string;
  created_by_user_id: string;
}

export interface ProductFormData {
  name: string;
  sku: string;
  buying_price_cents: number;
  selling_price_cents: number;
  category?: string;
  reorder_level: number;
}

export interface StockLevel {
  product_id: string;
  quantity: number;
  reorder_level: number;
  is_low_stock: boolean;
}
