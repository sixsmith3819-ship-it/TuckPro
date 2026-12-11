/**
 * ProductCard
 *
 * Displays a single product in the product list with optional quick-action
 * buttons for edit, archive, and stock adjustment.
 */

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { StockBadge } from './StockBadge';
import { PriceDisplay } from './PriceDisplay';

export interface ProductCardProps {
  product: any;
  onPress: () => void;
  onEdit?: () => void;
  onArchive?: () => void;
  onAdjustStock?: () => void;
  showActions?: boolean;
}

export function ProductCard({
  product,
  onPress,
  onEdit,
  onArchive,
  onAdjustStock,
  showActions = false,
}: ProductCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        marginBottom: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 2,
        elevation: 2,
      }}
    >
      {/* Row 1: name + stock badge */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 6,
        }}
      >
        <Text
          style={{
            fontSize: 15,
            fontWeight: '600',
            color: '#1F2937',
            flexShrink: 1,
            marginRight: 8,
          }}
          numberOfLines={1}
        >
          {product.product_name ?? 'Unnamed Product'}
        </Text>
        <StockBadge
          quantity={product.quantity ?? 0}
          minimumLevel={product.minimum_stock_level ?? 0}
        />
      </View>

      {/* Row 2: SKU + qty */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 4,
        }}
      >
        <Text style={{ fontSize: 11, color: '#6B7280' }}>
          {product.sku ? `SKU: ${product.sku}` : 'No SKU'}
        </Text>
        <Text style={{ fontSize: 12, color: '#374151', fontWeight: '500' }}>
          {`${product.quantity ?? 0} ${product.unit_of_measure ?? ''}`}
        </Text>
      </View>

      {/* Row 3: category + selling price */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: 11, color: '#3B82F6' }}>
          {product.category_name ?? product.category_id ?? 'Uncategorized'}
        </Text>
        <PriceDisplay
          amount={product.selling_price ?? 0}
          currency={product.currency ?? 'USD'}
          size="sm"
        />
      </View>

      {/* Action buttons */}
      {showActions && (onEdit || onArchive || onAdjustStock) && (
        <View
          style={{
            flexDirection: 'row',
            marginTop: 12,
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: '#F3F4F6',
            gap: 8,
          }}
        >
          {onEdit && (
            <TouchableOpacity
              onPress={onEdit}
              style={{
                flex: 1,
                backgroundColor: '#EFF6FF',
                borderRadius: 6,
                paddingVertical: 6,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 12, color: '#3B82F6', fontWeight: '600' }}>
                Edit
              </Text>
            </TouchableOpacity>
          )}
          {onAdjustStock && (
            <TouchableOpacity
              onPress={onAdjustStock}
              style={{
                flex: 1,
                backgroundColor: '#F0FDF4',
                borderRadius: 6,
                paddingVertical: 6,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 12, color: '#10B981', fontWeight: '600' }}>
                Adjust
              </Text>
            </TouchableOpacity>
          )}
          {onArchive && (
            <TouchableOpacity
              onPress={onArchive}
              style={{
                flex: 1,
                backgroundColor: '#FFF7ED',
                borderRadius: 6,
                paddingVertical: 6,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 12, color: '#F59E0B', fontWeight: '600' }}>
                Archive
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

export default ProductCard;
