/**
 * StockAdjustmentScreen
 *
 * Phase 4 — Wave 3B: Inventory Management UI
 *
 * Manually adjust a product's stock level.
 * Route params: { productId?: string }
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  FlatList,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useStockStore } from '@/stores/stockStore';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useAuthStore } from '@/stores/authStore';
import type { StockAdjustmentFormData } from '@/types/inventory';

// ============================================================================
// TYPES
// ============================================================================

type AdjustmentType = StockAdjustmentFormData['adjustment_type'];

const ADJUSTMENT_TYPES: Array<{ value: AdjustmentType; label: string; color: string }> = [
  { value: 'correction', label: 'Correction', color: '#3B82F6' },
  { value: 'damage', label: 'Damage', color: '#EF4444' },
  { value: 'expired', label: 'Expired', color: '#F59E0B' },
  { value: 'missing', label: 'Missing', color: '#8B5CF6' },
  { value: 'return', label: 'Return', color: '#10B981' },
];

// ============================================================================
// HELPERS
// ============================================================================

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <Text style={styles.label}>
      {label}
      {required ? <Text style={{ color: '#EF4444' }}> *</Text> : null}
    </Text>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <Text style={styles.fieldError}>{message}</Text>;
}

// ============================================================================
// SCREEN
// ============================================================================

export function StockAdjustmentScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { productId: initialProductId } = route.params ?? {};

  const { currentUser, businessId } = useAuthStore();
  const { adjustStock, isLoading } = useStockStore();
  const { products, loadProducts } = useInventoryStore();

  // Product selection
  const [selectedProductId, setSelectedProductId] = useState<string>(initialProductId ?? '');
  const [productSearch, setProductSearch] = useState('');
  const [productModalVisible, setProductModalVisible] = useState(false);

  // Form fields
  const [adjustmentType, setAdjustmentType] = useState<AdjustmentType>('correction');
  const [newQuantity, setNewQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [adjustmentDate, setAdjustmentDate] = useState(todayISO());

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (businessId) {
      loadProducts(businessId);
    }
  }, [businessId]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  const filteredProducts = products.filter((p) => {
    const q = productSearch.toLowerCase();
    return (
      p.product_name.toLowerCase().includes(q) ||
      (p.sku ?? '').toLowerCase().includes(q)
    );
  });

  const currentQty = selectedProduct?.quantity ?? 0;
  const newQty = parseFloat(newQuantity);
  const quantityChange = isNaN(newQty) ? null : newQty - currentQty;

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!selectedProductId) errs.product = 'Please select a product';
    const qty = parseFloat(newQuantity);
    if (!newQuantity || isNaN(qty) || qty < 0) {
      errs.new_quantity = 'New quantity must be 0 or greater';
    }
    if (!reason.trim() || reason.trim().length < 10) {
      errs.reason = 'Reason must be at least 10 characters';
    }
    if (!adjustmentDate.trim()) errs.adjustment_date = 'Date is required';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = useCallback(async () => {
    if (!validate()) return;

    const qty = parseFloat(newQuantity);
    const change = qty - currentQty;
    const changeAbs = Math.abs(change);
    const largePct = currentQty > 0 ? changeAbs / currentQty : 0;

    const doSave = async () => {
      try {
        await adjustStock(businessId ?? '', currentUser?.id ?? '', {
          product_id: selectedProductId,
          new_quantity: qty,
          adjustment_type: adjustmentType,
          reason: reason.trim(),
          adjustment_date: adjustmentDate,
        });

        Alert.alert(
          'Stock Adjusted',
          `Stock for "${selectedProduct?.product_name}" updated to ${qty} ${selectedProduct?.unit_of_measure ?? 'units'}.`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } catch (err) {
        Alert.alert('Error', err instanceof Error ? err.message : 'Failed to adjust stock');
      }
    };

    // Warn on large adjustments (>30% of current stock)
    if (currentQty > 0 && largePct > 0.3) {
      Alert.alert(
        'Large Adjustment',
        `This adjustment changes stock by ${change >= 0 ? '+' : ''}${change} units (${(largePct * 100).toFixed(0)}% of current stock). Are you sure?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Confirm', onPress: doSave },
        ]
      );
    } else {
      await doSave();
    }
  }, [
    selectedProductId,
    newQuantity,
    adjustmentType,
    reason,
    adjustmentDate,
    businessId,
    currentUser,
    adjustStock,
    navigation,
    selectedProduct,
    currentQty,
  ]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Product selector */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Product" required />
          {initialProductId ? (
            <View style={styles.lockedProduct}>
              <Text style={styles.lockedProductName}>
                {selectedProduct?.product_name ?? 'Loading…'}
              </Text>
              <Text style={styles.lockedProductSku}>
                SKU: {selectedProduct?.sku ?? '—'} · Current: {currentQty} {selectedProduct?.unit_of_measure ?? ''}
              </Text>
            </View>
          ) : (
            <>
              <TouchableOpacity
                onPress={() => setProductModalVisible(true)}
                style={[styles.selectorBtn, fieldErrors.product ? styles.errorBorder : null]}
              >
                <Text
                  style={[
                    styles.selectorBtnText,
                    !selectedProduct && { color: '#9CA3AF' },
                  ]}
                >
                  {selectedProduct
                    ? `${selectedProduct.product_name} · Stock: ${currentQty}`
                    : 'Tap to select a product'}
                </Text>
                <Text style={styles.chevron}>▼</Text>
              </TouchableOpacity>
              <FieldError message={fieldErrors.product} />
            </>
          )}
        </View>

        {/* Adjustment type pills */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Adjustment Type" required />
          <View style={styles.pillsRow}>
            {ADJUSTMENT_TYPES.map((at) => (
              <TouchableOpacity
                key={at.value}
                onPress={() => setAdjustmentType(at.value)}
                style={[
                  styles.pill,
                  adjustmentType === at.value && { backgroundColor: at.color, borderColor: at.color },
                ]}
              >
                <Text
                  style={[
                    styles.pillText,
                    adjustmentType === at.value && { color: '#FFFFFF' },
                  ]}
                >
                  {at.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* New quantity */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="New Quantity" required />
          <TextInput
            value={newQuantity}
            onChangeText={setNewQuantity}
            placeholder={selectedProduct ? String(currentQty) : '0'}
            placeholderTextColor="#9CA3AF"
            keyboardType="decimal-pad"
            style={[styles.input, fieldErrors.new_quantity ? styles.errorBorder : null]}
          />
          <FieldError message={fieldErrors.new_quantity} />

          {/* Change preview */}
          {selectedProduct && quantityChange !== null ? (
            <View style={styles.changePreview}>
              <Text style={styles.changePreviewText}>
                {currentQty}
                {' → '}
                {newQty}
                {'  ('}
                <Text
                  style={{
                    color: quantityChange >= 0 ? '#10B981' : '#EF4444',
                    fontWeight: '700',
                  }}
                >
                  {quantityChange >= 0 ? '+' : ''}{quantityChange}
                </Text>
                {')'}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Reason */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Reason" required />
          <TextInput
            value={reason}
            onChangeText={setReason}
            placeholder="Explain the reason for this adjustment (min 10 characters)"
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={3}
            style={[
              styles.input,
              styles.multilineInput,
              fieldErrors.reason ? styles.errorBorder : null,
            ]}
          />
          <View style={styles.reasonFooter}>
            <FieldError message={fieldErrors.reason} />
            <Text style={styles.charCount}>{reason.length} chars</Text>
          </View>
        </View>

        {/* Adjustment date */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Adjustment Date" required />
          <TextInput
            value={adjustmentDate}
            onChangeText={setAdjustmentDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#9CA3AF"
            style={[styles.input, fieldErrors.adjustment_date ? styles.errorBorder : null]}
          />
          <FieldError message={fieldErrors.adjustment_date} />
        </View>

        {/* Save button */}
        <TouchableOpacity
          onPress={handleSave}
          disabled={isLoading}
          style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitBtnText}>✓ Save Adjustment</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Product selection modal */}
      <Modal
        visible={productModalVisible}
        animationType="slide"
        onRequestClose={() => setProductModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Product</Text>
            <TouchableOpacity onPress={() => setProductModalVisible(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            value={productSearch}
            onChangeText={setProductSearch}
            placeholder="Search by name or SKU..."
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
            autoFocus
          />
          <FlatList
            data={filteredProducts}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => {
                  setSelectedProductId(item.id);
                  setNewQuantity(String(item.quantity));
                  setProductModalVisible(false);
                  setProductSearch('');
                }}
                style={[
                  styles.productRow,
                  selectedProductId === item.id && styles.productRowSelected,
                ]}
              >
                <Text style={styles.productRowName}>{item.product_name}</Text>
                <Text style={styles.productRowDetail}>
                  SKU: {item.sku ?? '—'} · Stock: {item.quantity} {item.unit_of_measure}
                </Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No products found</Text>
            }
          />
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 16 },
  fieldContainer: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2937',
    backgroundColor: '#FFFFFF',
  },
  errorBorder: { borderColor: '#EF4444' },
  multilineInput: { height: 80, textAlignVertical: 'top', paddingTop: 10 },
  fieldError: { fontSize: 12, color: '#EF4444', marginTop: 4 },
  pillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  pillText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  selectorBtn: {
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
  selectorBtnText: { flex: 1, fontSize: 14, color: '#1F2937' },
  chevron: { fontSize: 10, color: '#6B7280', marginLeft: 8 },
  lockedProduct: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: '#F3F4F6',
  },
  lockedProductName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  lockedProductSku: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  changePreview: {
    marginTop: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 10,
  },
  changePreviewText: { fontSize: 14, color: '#374151', fontWeight: '500' },
  reasonFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 2,
  },
  charCount: { fontSize: 11, color: '#9CA3AF' },
  submitBtn: {
    backgroundColor: '#10B981',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  modalContainer: { flex: 1, backgroundColor: '#F9FAFB' },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#1F2937' },
  modalClose: { fontSize: 20, color: '#6B7280', padding: 4 },
  searchInput: {
    margin: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2937',
    backgroundColor: '#FFFFFF',
  },
  productRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    backgroundColor: '#FFFFFF',
  },
  productRowSelected: { backgroundColor: '#F0FDF4' },
  productRowName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  productRowDetail: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  emptyText: { textAlign: 'center', color: '#9CA3AF', marginTop: 32, fontSize: 14 },
});

export default StockAdjustmentScreen;
