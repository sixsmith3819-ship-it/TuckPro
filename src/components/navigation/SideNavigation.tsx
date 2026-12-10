/**
 * Side Navigation Component
 * 
 * Tablet navigation (md+ breakpoints only)
 * Displays as a sidebar on the left
 */

import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useBreakpoint } from '@/hooks';

export interface NavItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onPress: () => void;
}

interface SideNavigationProps {
  items: NavItem[];
  activeId?: string;
  onItemPress?: (id: string) => void;
  width?: number;
}

export const SideNavigation: React.FC<SideNavigationProps> = ({
  items,
  activeId,
  onItemPress,
  width = 256, // 256px default width
}) => {
  const { currentBreakpoint } = useBreakpoint();

  // Only render on tablet breakpoints
  const isTablet = currentBreakpoint === 'md' || currentBreakpoint === 'lg' || currentBreakpoint === 'xl';
  if (!isTablet) {
    return null;
  }

  return (
    <View
      style={{
        width,
        borderRightWidth: 1,
        borderRightColor: '#E5E7EB',
        backgroundColor: '#F9FAFB',
        paddingTop: 16,
      }}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => {
                onItemPress?.(item.id);
                item.onPress?.();
              }}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderLeftWidth: 4,
                borderLeftColor: isActive ? '#14A085' : 'transparent',
                backgroundColor: isActive ? '#E8F7F5' : 'transparent',
              }}
            >
              {item.icon && (
                <View style={{ marginBottom: 8 }}>
                  {item.icon}
                </View>
              )}
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: isActive ? '600' : '500',
                  color: isActive ? '#14A085' : '#4B5563',
                }}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default SideNavigation;
