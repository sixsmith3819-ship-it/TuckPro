/**
 * Sales transaction types
 */

export type Currency = 'USD' | 'ZWL';

export interface Sale {
  id: string;
  sale_date: string;
  product_id: string;
  quantity_sold: number;
  selling_price_cents: number;
  total_cents: number;
  currency: Currency;
  created_by_user_id: string;
  created_at: string;
}

export interface SaleLineItem {
  product_id: string;
  quantity: number;
  selling_price_cents: number;
}

export interface SaleFormData {
  items: SaleLineItem[];
  currency: Currency;
  notes?: string;
}
