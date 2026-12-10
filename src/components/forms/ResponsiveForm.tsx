/**
 * ResponsiveForm Component
 * 
 * Form wrapper with responsive layout
 * - Single column on mobile (xs/sm)
 * - Two columns on tablet (md+)
 */

import React, { Children } from 'react';
import { View, ViewProps, ScrollView } from 'react-native';
import { useBreakpoint } from '@/hooks';

interface ResponsiveFormProps extends ViewProps {
  children: React.ReactNode;
  gap?: number;
}

export const ResponsiveForm: React.FC<ResponsiveFormProps> = ({
  children,
  gap = 16,
  style,
  ...props
}) => {
  const { isMobile } = useBreakpoint();

  if (isMobile) {
    // Single column layout for mobile
    return (
      <ScrollView style={[{ flex: 1 }, style]} {...props}>
        <View className=\"flex-col\">
          {Children.map(children, (child, index) => (
            <View key={index} style={{ marginBottom: index === (Children.count(children) - 1) ? 0 : gap }}>
              {child}
            </View>
          ))}
        </View>
      </ScrollView>
    );
  }

  // Two-column layout for tablet
  return (
    <ScrollView style={[{ flex: 1 }, style]} {...props}>
      <View className=\"flex-row flex-wrap\">
        {Children.map(children, (child, index) => (
          <View
            key={index}
            style={{
              width: '50%',
              paddingHorizontal: gap / 2,
              marginBottom: gap,
            }}
          >
            {child}
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export default ResponsiveForm;
