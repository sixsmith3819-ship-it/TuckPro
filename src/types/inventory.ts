/**
 * Inventory movement types
 */

export type MovementType = 'purchase' | 'sale' | 'adjustment';

export interface InventoryMovement {
  id: string;
  product_id: string;
  movement_type: MovementType;
  quantity_change: number;
  created_by_user_id: string;
  created_at: string;
  notes?: string;
}

export interface InventoryMovementFormData {
  product_id: string;
  movement_type: MovementType;
  quantity_change: number;
  notes?: string;
}
