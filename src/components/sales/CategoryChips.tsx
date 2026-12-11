/**
 * CategoryChips
 *
 * Phase 5 Part 1 — Sales Interface
 *
 * A horizontally scrollable row of pill chips used to filter the
 * product catalogue by category.  The first chip is always "All".
 */

import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import type { Category } from '@/database/types';

export interface CategoryChipsProps {
  categories: Category[];
  /** null means "All" is selected */
  activeCategoryId: string | null;
  onSelect: (categoryId: string | null) => void;
}

export function CategoryChips({
  categories,
  activeCategoryId,
  onSelect,
}: CategoryChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 6, gap: 8 }}
      style={{ flexGrow: 0 }}
    >
      {/* "All" chip */}
      <Chip
        label="All"
        active={activeCategoryId === null}
        onPress={() => onSelect(null)}
      />

      {categories.map((cat) => (
        <Chip
          key={cat.id}
          label={cat.category_name}
          active={activeCategoryId === cat.id}
          onPress={() => onSelect(cat.id)}
        />
      ))}
    </ScrollView>
  );
}

// ── Internal chip ────────────────────────────────────────────────────────────

interface ChipProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

function Chip({ label, active, onPress }: ChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={{
        height: 34,
        minWidth: 60,
        paddingHorizontal: 14,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: active ? '#10B981' : '#FFFFFF',
        borderWidth: 1,
        borderColor: active ? '#10B981' : '#D1D5DB',
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
    >
      <Text
        style={{
          fontSize: 13,
          fontWeight: active ? '600' : '400',
          color: active ? '#FFFFFF' : '#6B7280',
        }}
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default CategoryChips;
