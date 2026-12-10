/**
 * Bottom Navigation Component
 * 
 * Mobile navigation (xs/sm breakpoints only)
 * Displays as a tab bar at the bottom of the screen
 */

import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { useBreakpoint } from '@/hooks';

export interface NavItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onPress: () => void;
}

interface BottomNavigationProps {
  items: NavItem[];
  activeId?: string;
  onItemPress?: (id: string) => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  items,
  activeId,
  onItemPress,
}) => {
  const { currentBreakpoint } = useBreakpoint();

  // Only render on mobile breakpoints
  const isMobile = currentBreakpoint === 'xs' || currentBreakpoint === 'sm';
  if (!isMobile) {
    return null;
  }

  return (
    <View
      style={{
        height: 64,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
      }}
    >
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <TouchableOpacity
            key={item.id}
            onPress={() => {
              onItemPress?.(item.id);
              item.onPress?.();
            }}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            {item.icon && (
              <View style={{ marginBottom: 4 }}>
                {item.icon}
              </View>
            )}
            <Text
              style={{
                fontSize: 12,
                fontWeight: isActive ? '600' : '500',
                color: isActive ? '#14A085' : '#4B5563',
              }}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default BottomNavigation;
