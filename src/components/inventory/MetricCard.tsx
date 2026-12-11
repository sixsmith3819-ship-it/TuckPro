/**
 * MetricCard
 *
 * Displays a single dashboard metric with optional severity colouring,
 * a badge counter, and an optional press handler.
 */

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

export interface MetricCardProps {
  label: string;
  value: string | number;
  icon?: string;
  severity?: 'normal' | 'warning' | 'critical';
  badge?: number;
  onPress?: () => void;
  style?: object;
}

const BORDER_COLOR: Record<NonNullable<MetricCardProps['severity']>, string> = {
  critical: '#EF4444',
  warning: '#F59E0B',
  normal: '#3B82F6',
};

export function MetricCard({
  label,
  value,
  icon,
  severity = 'normal',
  badge,
  onPress,
  style,
}: MetricCardProps) {
  const borderColor = BORDER_COLOR[severity];

  const inner = (
    <View
      style={[
        {
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          padding: 16,
          borderLeftWidth: 4,
          borderLeftColor: borderColor,
          // shadow
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.06,
          shadowRadius: 2,
          elevation: 2,
        },
        style,
      ]}
    >
      {/* Badge */}
      {badge !== undefined && badge > 0 && (
        <View
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            backgroundColor: '#EF4444',
            borderRadius: 10,
            minWidth: 20,
            height: 20,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 4,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>
            {badge > 99 ? '99+' : badge}
          </Text>
        </View>
      )}

      {/* Icon row */}
      {icon ? (
        <Text style={{ fontSize: 20, marginBottom: 4 }}>{icon}</Text>
      ) : null}

      {/* Label */}
      <Text
        className="text-sm font-medium text-gray-500"
        style={{ fontSize: 12, fontWeight: '500', color: '#6B7280' }}
      >
        {label}
      </Text>

      {/* Value */}
      <Text
        className="text-2xl font-bold text-gray-800 mt-1"
        style={{ fontSize: 24, fontWeight: '700', color: '#1F2937', marginTop: 4 }}
      >
        {String(value)}
      </Text>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {inner}
      </TouchableOpacity>
    );
  }

  return inner;
}

export default MetricCard;
