/**
 * ResponsiveCard Component
 * 
 * Card wrapper with responsive padding and border radius
 */

import React from 'react';
import { View, ViewProps } from 'react-native';
import { useBreakpoint } from '@/hooks';

interface ResponsiveCardProps extends ViewProps {
  children: React.ReactNode;
  shadow?: 'sm' | 'md' | 'lg' | 'none';
}

export const ResponsiveCard: React.FC<ResponsiveCardProps> = ({
  children,
  shadow = 'md',
  style,
  ...props
}) => {
  const { currentBreakpoint } = useBreakpoint();

  // Determine padding based on breakpoint
  const getPaddingClass = (): string => {
    switch (currentBreakpoint) {
      case 'xs':
      case 'sm':
        return 'p-3'; // 12px
      case 'md':
      case 'lg':
      case 'xl':
        return 'p-4'; // 16px
      default:
        return 'p-4';
    }
  };

  // Determine border radius
  const getBorderRadiusClass = (): string => {
    switch (currentBreakpoint) {
      case 'xs':
        return 'rounded-lg'; // 8px
      case 'sm':
        return 'rounded-lg'; // 8px
      default:
        return 'rounded-xl'; // 12px
    }
  };

  // Shadow styles
  const getShadowStyles = () => {
    if (shadow === 'none') return {};
    if (shadow === 'sm') {
      return {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.18,
        shadowRadius: 1.0,
        elevation: 1,
      };
    }
    if (shadow === 'lg') {
      return {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
      };
    }
    // md (default)
    return {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    };
  };

  const cardStyle = [
    {
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: '#E5E7EB',
    },
    getShadowStyles(),
    style,
  ];

  return (
    <View
      className={\\ \\}
      style={cardStyle}
      {...props}
    >
      {children}
    </View>
  );
};

export default ResponsiveCard;
