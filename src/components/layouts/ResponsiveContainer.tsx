/**
 * ResponsiveContainer Component
 * 
 * Adapts padding and width based on screen size
 * - Mobile (xs/sm): Full width with responsive padding
 * - Tablet (md+): Constrained width with centered layout
 */

import React from 'react';
import { View, ViewProps } from 'react-native';
import { useBreakpoint } from '@/hooks';

interface ResponsiveContainerProps extends ViewProps {
  children: React.ReactNode;
  variant?: 'page' | 'section' | 'card';
  maxWidth?: number;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  variant = 'page',
  maxWidth = 1200,
  style,
  ...props
}) => {
  const { currentBreakpoint, isMobile } = useBreakpoint();

  // Determine padding based on breakpoint
  const getPaddingClass = (): string => {
    switch (currentBreakpoint) {
      case 'xs':
        return 'px-4'; // 16px
      case 'sm':
        return 'px-4'; // 16px
      case 'md':
        return 'px-6'; // 24px
      case 'lg':
      case 'xl':
        return 'px-8'; // 32px
      default:
        return 'px-4';
    }
  };

  // Determine max width for tablet layouts
  const getMaxWidthStyle = (): object => {
    if (isMobile) {
      return {};
    }
    return {
      maxWidth,
      marginLeft: 'auto',
      marginRight: 'auto',
    };
  };

  const containerStyle = [
    {
      flex: 1,
    },
    getMaxWidthStyle(),
    style,
  ];

  return (
    <View className={getPaddingClass()} style={containerStyle} {...props}>
      {children}
    </View>
  );
};

export default ResponsiveContainer;
