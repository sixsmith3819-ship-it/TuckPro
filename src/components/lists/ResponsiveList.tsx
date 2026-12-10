/**
 * ResponsiveList Component
 * 
 * Displays data as a list on mobile and table on tablet
 */

import React from 'react';
import { View, FlatList, ScrollView, ViewProps } from 'react-native';
import { useBreakpoint } from '@/hooks';

interface ResponsiveListProps<T> extends ViewProps {
  data: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  renderTable?: (data: T[]) => React.ReactNode;
  keyExtractor?: (item: T, index: number) => string;
  gap?: number;
}

export const ResponsiveList = React.forwardRef<View, ResponsiveListProps<any>>(
  ({
    data,
    renderItem,
    renderTable,
    keyExtractor = (_, index) => index.toString(),
    gap = 12,
    style,
    ...props
  }, ref) => {
    const { isMobile } = useBreakpoint();

    if (isMobile) {
      // List view for mobile
      return (
        <FlatList
          ref={ref as any}
          data={data}
          renderItem={({ item, index }) => (
            <View style={{ marginBottom: gap }}>
              {renderItem(item, index)}
            </View>
          )}
          keyExtractor={keyExtractor}
          scrollEnabled={false}
          style={[{ flex: 1 }, style]}
          {...props}
        />
      );
    }

    // Table view for tablet
    if (renderTable) {
      return (
        <ScrollView
          ref={ref}
          horizontal
          style={[{ flex: 1 }, style]}
          {...props}
        >
          {renderTable(data)}
        </ScrollView>
      );
    }

    // Fallback to list view if no renderTable provided
    return (
      <FlatList
        ref={ref as any}
        data={data}
        renderItem={({ item, index }) => (
          <View style={{ marginBottom: gap }}>
            {renderItem(item, index)}
          </View>
        )}
        keyExtractor={keyExtractor}
        scrollEnabled={false}
        style={[{ flex: 1 }, style]}
        {...props}
      />
    );
  }
);

ResponsiveList.displayName = 'ResponsiveList';

export default ResponsiveList;
