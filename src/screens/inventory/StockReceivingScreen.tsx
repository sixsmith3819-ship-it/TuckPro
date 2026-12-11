/**
 * StockReceivingScreen
 *
 * Phase 4 — Wave 3B: Inventory Management UI
 *
 * Record stock received from a supplier or other source.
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

export function StockReceivingScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { productId: initialProductId } = route.params ?? {};

  const { currentUser, businessId } = useAuthStore();
  const { receiveStock, isLoading } = useStockStore();
  const { products, loadProducts } = useInventoryStore();

  // Product selection state
  const [selectedProductId, setSelectedProductId] = useState<string>(initialProductId ?? '');
  const [productSearch, setProductSearch] = useState('');
  const [productModalVisible, setProductModalVisible] = useState(false);

  // Form fields
  const [quantityReceived, setQuantityReceived] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [supplier, setSupplier] = useState('');
  const [dateReceived, setDateReceived] = useState(todayISO());
  const [referenceNumber, setReferenceNumber] = useState('');
  const [notes, setNotes] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Load products on mount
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
  const received = parseFloat(quantityReceived) || 0;
  const newTotal = currentQty + received;

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!selectedProductId) errs.product = 'Please select a product';
    const qty = parseFloat(quantityReceived);
    if (!quantityReceived || isNaN(qty) || qty <= 0) {
      errs.quantity_received = 'Quantity must be greater than zero';
    }
    const price = parseFloat(purchasePrice);
    if (!purchasePrice || isNaN(price) || price < 0) {
      errs.purchase_price = 'Must be a non-negative number';
    }
    if (!dateReceived.trim()) errs.date_received = 'Date is required';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = useCallback(async () => {
    if (!validate()) return;

    // For Phase 4, supplier info goes into notes
    const combinedNotes = supplier.trim()
      ? `Supplier: ${supplier.trim()}${notes.trim() ? '\n' + notes.trim() : ''}`
      : notes.trim() || undefined;

    try {
      await receiveStock(businessId ?? '', currentUser?.id ?? '', {
        product_id: selectedProductId,
        quantity_received: parseFloat(quantityReceived),
        purchase_price: parseFloat(purchasePrice),
        date_received: dateReceived,
        reference_number: referenceNumber.trim() || undefined,
        notes: combinedNotes,
      });

      Alert.alert(
        'Stock Received',
        `Successfully recorded ${quantityReceived} ${selectedProduct?.unit_of_measure ?? 'units'} received for "${selectedProduct?.product_name}".`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to receive stock');
    }
  }, [
    selectedProductId,
    quantityReceived,
    purchasePrice,
    supplier,
    dateReceived,
    referenceNumber,
    notes,
    businessId,
    currentUser,
    receiveStock,
    navigation,
    selectedProduct,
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
                SKU: {selectedProduct?.sku ?? '—'}
              </Text>
            </View>
          ) : (
            <>
              <TouchableOpacity
                onPress={() => setProductModalVisible(true)}
                style={[styles.selectorBtn, fieldErrors.product ? styles.inputError : null]}
              >
                <Text
                  style={[
                    styles.selectorBtnText,
                    !selectedProduct && { color: '#9CA3AF' },
                  ]}
                >
                  {selectedProduct
                    ? `${selectedProduct.product_name} (${selectedProduct.sku ?? 'No SKU'})`
                    : 'Tap to select a product'}
                </Text>
                <Text style={styles.chevron}>▼</Text>
              </TouchableOpacity>
              <FieldError message={fieldErrors.product} />
            </>
          )}
        </View>

        {/* Quantity */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Quantity Received" required />
          <TextInput
            value={quantityReceived}
            onChangeText={setQuantityReceived}
            placeholder="0"
            placeholderTextColor="#9CA3AF"
            keyboardType="decimal-pad"
            style={[styles.input, fieldErrors.quantity_received ? styles.inputError : null]}
          />
          <FieldError message={fieldErrors.quantity_received} />

          {/* Stock level preview */}
          {selectedProduct && received > 0 ? (
            <View style={styles.previewBox}>
              <Text style={styles.previewText}>
                Current: <Text style={styles.previewNum}>{currentQty}</Text>
                {'  +  '}Received: <Text style={styles.previewNum}>{received}</Text>
                {'  =  '}New: <Text style={[styles.previewNum, { color: '#10B981' }]}>{newTotal}</Text>
                {' '}
                <Text style={styles.previewUnit}>{selectedProduct.unit_of_measure}</Text>
              </Text>
            </View>
          ) : null}
        </View>

        {/* Purchase price */}
        <View style={styles.fieldContainer}>
          <FieldLabel label={`Purchase Price per Unit (${selectedProduct?.currency ?? 'USD'})`} required />
          <TextInput
            value={purchasePrice}
            onChangeText={setPurchasePrice}
            placeholder="0.00"
            placeholderTextColor="#9CA3AF"
            keyboardType="decimal-pad"
            style={[styles.input, fieldErrors.purchase_price ? styles.inputError : null]}
          />
          <FieldError message={fieldErrors.purchase_price} />
        </View>

        {/* Supplier */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Supplier (optional)" />
          <TextInput
            value={supplier}
            onChangeText={setSupplier}
            placeholder="Supplier name or company"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />
        </View>

        {/* Date received */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Date Received" required />
          <TextInput
            value={dateReceived}
            onChangeText={setDateReceived}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#9CA3AF"
            style={[styles.input, fieldErrors.date_received ? styles.inputError : null]}
          />
          <FieldError message={fieldErrors.date_received} />
        </View>

        {/* Reference number */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Reference / Invoice Number (optional)" />
          <TextInput
            value={referenceNumber}
            onChangeText={setReferenceNumber}
            placeholder="INV-001"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />
        </View>

        {/* Notes */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Notes (optional)" />
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Additional notes..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={3}
            style={[styles.input, styles.multilineInput]}
          />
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
            <Text style={styles.submitBtnText}>📦 Receive Stock</Text>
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
  inputError: { borderColor: '#EF4444' },
  multilineInput: { height: 80, textAlignVertical: 'top', paddingTop: 10 },
  fieldError: { fontSize: 12, color: '#EF4444', marginTop: 4 },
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
  previewBox: {
    marginTop: 8,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 10,
  },
  previewText: { fontSize: 13, color: '#374151' },
  previewNum: { fontWeight: '700', color: '#1F2937' },
  previewUnit: { color: '#6B7280' },
  submitBtn: {
    backgroundColor: '#3B82F6',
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
  productRowSelected: { backgroundColor: '#EFF6FF' },
  productRowName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  productRowDetail: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  emptyText: { textAlign: 'center', color: '#9CA3AF', marginTop: 32, fontSize: 14 },
});

export default StockReceivingScreen;
