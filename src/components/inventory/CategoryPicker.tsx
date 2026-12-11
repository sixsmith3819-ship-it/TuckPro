/**
 * CategoryPicker
 *
 * Phase 4 — Wave 3B: Inventory Management UI
 *
 * Loads categories from inventoryStore and presents them via Alert
 * buttons. Includes a "+ Create New" option that prompts for a name.
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  StyleSheet,
} from 'react-native';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useAuthStore } from '@/stores/authStore';

export interface CategoryPickerProps {
  businessId: string;
  selectedCategoryId: string | null;
  onSelect: (categoryId: string | null) => void;
}

export function CategoryPicker({
  businessId,
  selectedCategoryId,
  onSelect,
}: CategoryPickerProps) {
  const { categories, loadCategories, createCategory } = useInventoryStore();
  const { currentUser } = useAuthStore();

  // Modal state for creating a new category (fallback when Alert.prompt unavailable)
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (businessId) {
      loadCategories(businessId);
    }
  }, [businessId]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);

  const handleCreateNew = () => {
    // Alert.prompt is iOS-only. Use modal approach for cross-platform.
    setNewCategoryName('');
    setCreateModalVisible(true);
  };

  const handleConfirmCreate = async () => {
    const name = newCategoryName.trim();
    if (!name) return;
    setCreating(true);
    try {
      const id = await createCategory(
        businessId,
        currentUser?.id ?? 'system',
        name
      );
      onSelect(id);
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'Failed to create category'
      );
    } finally {
      setCreating(false);
      setCreateModalVisible(false);
    }
  };

  const handlePress = () => {
    const buttons: Array<{ text: string; onPress?: () => void; style?: 'cancel' | 'default' | 'destructive' }> = [
      {
        text: 'No Category',
        onPress: () => onSelect(null),
      },
      ...categories.map((cat) => ({
        text: cat.category_name,
        onPress: () => onSelect(cat.id),
      })),
      {
        text: '+ Create New',
        onPress: handleCreateNew,
      },
      {
        text: 'Cancel',
        style: 'cancel' as const,
      },
    ];

    Alert.alert('Select Category', undefined, buttons);
  };

  return (
    <View>
      <TouchableOpacity onPress={handlePress} style={styles.picker}>
        <Text style={[styles.pickerText, !selectedCategory && styles.placeholder]}>
          {selectedCategory ? selectedCategory.category_name : 'No Category'}
        </Text>
        <Text style={styles.chevron}>▼</Text>
      </TouchableOpacity>

      {/* Create new category modal */}
      <Modal
        visible={createModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>New Category</Text>
            <TextInput
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              placeholder="Category name"
              placeholderTextColor="#9CA3AF"
              style={styles.modalInput}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setCreateModalVisible(false)}
                style={[styles.modalBtn, styles.modalBtnCancel]}
              >
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleConfirmCreate}
                disabled={creating || newCategoryName.trim().length === 0}
                style={[
                  styles.modalBtn,
                  styles.modalBtnConfirm,
                  (creating || newCategoryName.trim().length === 0) && styles.disabledBtn,
                ]}
              >
                <Text style={styles.modalBtnConfirmText}>
                  {creating ? 'Creating…' : 'Create'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  picker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
  },
  pickerText: {
    fontSize: 14,
    color: '#1F2937',
    flex: 1,
  },
  placeholder: {
    color: '#9CA3AF',
  },
  chevron: {
    fontSize: 10,
    color: '#6B7280',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 360,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2937',
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  modalBtn: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  modalBtnCancel: {
    backgroundColor: '#F3F4F6',
  },
  modalBtnCancelText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '600',
  },
  modalBtnConfirm: {
    backgroundColor: '#3B82F6',
  },
  modalBtnConfirmText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  disabledBtn: {
    opacity: 0.5,
  },
});

export default CategoryPicker;
