/**
 * ProductSearchBar
 *
 * Text input with a search icon prefix and a clear button that appears
 * when the field is non-empty.
 */

import React from 'react';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';

export interface ProductSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
  placeholder?: string;
}

export function ProductSearchBar({
  value,
  onChangeText,
  onClear,
  placeholder = 'Search products…',
}: ProductSearchBarProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 8,
        marginBottom: 12,
      }}
    >
      {/* Search icon */}
      <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>

      {/* Input */}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        style={{ flex: 1, fontSize: 14, color: '#1F2937', padding: 0 }}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
      />

      {/* Clear button */}
      {value.length > 0 && (
        <TouchableOpacity onPress={onClear} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={{ fontSize: 16, color: '#9CA3AF', fontWeight: '700' }}>×</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default ProductSearchBar;
