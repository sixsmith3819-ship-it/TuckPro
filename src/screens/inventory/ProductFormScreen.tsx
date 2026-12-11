/**
 * ProductFormScreen
 *
 * Phase 4 — Wave 3B: Inventory Management UI
 *
 * Create / edit a product.
 * - Create mode: no productId route param
 * - Edit mode:   productId route param present
 *
 * Responsive: single column on xs/sm, two-column on md+ (>=768 px).
 * Uses React Hook Form with inline validation.
 */

import { BarcodeInput } from '@/components/inventory/BarcodeInput';
import { CategoryPicker } from '@/components/inventory/CategoryPicker';
import { generateSKU } from '@/services/productService';
import { useAuthStore } from '@/stores/authStore';
import { useInventoryStore } from '@/stores/inventoryStore';
import { calculateProfitMargin } from '@/utils/currency';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from 'react-native';

// ============================================================================
// TYPES
// ============================================================================

type ProductFormValues = {
  product_name: string;
  sku: string;
  barcode: string;
  category_id: string | null;
  buying_price: string;
  selling_price: string;
  currency: 'USD' | 'ZWG';
  quantity: string;
  minimum_stock_level: string;
  unit_of_measure: string;
  expiry_date: string;
  description: string;
};

// ============================================================================
// INLINE VALIDATION
// ============================================================================

function validateForm(
  data: ProductFormValues,
  isEditMode: boolean
): Record<string, string> {
  const errs: Record<string, string> = {};

  if (!data.product_name.trim()) {
    errs.product_name = 'Product name is required';
  }
  const buying = parseFloat(data.buying_price);
  if (!data.buying_price.trim() || isNaN(buying) || buying < 0) {
    errs.buying_price = 'Must be a non-negative number';
  }
  const selling = parseFloat(data.selling_price);
  if (!data.selling_price.trim() || isNaN(selling) || selling < 0) {
    errs.selling_price = 'Must be a non-negative number';
  }
  if (!isEditMode) {
    const qty = parseFloat(data.quantity);
    if (isNaN(qty) || qty < 0) {
      errs.quantity = 'Must be a non-negative number';
    }
  }
  const minLevel = parseFloat(data.minimum_stock_level);
  if (isNaN(minLevel) || minLevel < 0) {
    errs.minimum_stock_level = 'Must be a non-negative number';
  }
  if (!data.unit_of_measure.trim()) {
    errs.unit_of_measure = 'Unit of measure is required';
  }
  if (data.description && data.description.length > 500) {
    errs.description = 'Description must be 500 characters or fewer';
  }
  return errs;
}

// ============================================================================
// UNIT SUGGESTIONS
// ============================================================================

const UNIT_SUGGESTIONS = ['units', 'kg', 'liters', 'boxes', 'bottles', 'packs'];

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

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

function SectionTitle({ title }: { title: string }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

// ============================================================================
// SCREEN
// ============================================================================

export function ProductFormScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { productId, scannedBarcode } = route.params ?? {};
  const isEditMode = !!productId;

  const { width } = useWindowDimensions();
  const isTwoColumn = width >= 768;

  const { currentUser, businessId } = useAuthStore();
  const {
    selectedProduct,
    isLoading,
    error,
    loadProductDetails,
    createProduct,
    updateProduct,
  } = useInventoryStore();

  const isDirtyRef = useRef(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const { control, handleSubmit, watch, setValue, reset, formState } =
    useForm<ProductFormValues>({
      defaultValues: {
        product_name: '',
        sku: '',
        barcode: '',
        category_id: null,
        buying_price: '',
        selling_price: '',
        currency: 'USD',
        quantity: '0',
        minimum_stock_level: '0',
        unit_of_measure: 'units',
        expiry_date: '',
        description: '',
      },
    });

  // Track dirty state
  useEffect(() => {
    isDirtyRef.current = formState.isDirty;
  }, [formState.isDirty]);

  // Load existing product data in edit mode
  useEffect(() => {
    if (isEditMode && productId) {
      loadProductDetails(productId);
    }
  }, [productId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Populate form from loaded product
  useEffect(() => {
    if (isEditMode && selectedProduct && selectedProduct.id === productId) {
      reset({
        product_name: selectedProduct.product_name ?? '',
        sku: selectedProduct.sku ?? '',
        barcode: selectedProduct.barcode ?? '',
        category_id: selectedProduct.category_id ?? null,
        buying_price: String(selectedProduct.buying_price / 100),
        selling_price: String(selectedProduct.selling_price / 100),
        currency: (selectedProduct.currency as 'USD' | 'ZWG') ?? 'USD',
        quantity: String(selectedProduct.quantity),
        minimum_stock_level: String(selectedProduct.minimum_stock_level),
        unit_of_measure: selectedProduct.unit_of_measure ?? 'units',
        expiry_date: selectedProduct.expiry_date ?? '',
        description: selectedProduct.description ?? '',
      });
    }
  }, [selectedProduct]); // eslint-disable-line react-hooks/exhaustive-deps

  // Populate barcode from barcode scanner return
  useFocusEffect(
    useCallback(() => {
      if (scannedBarcode) {
        setValue('barcode', scannedBarcode, { shouldDirty: true });
      }
    }, [scannedBarcode, setValue])
  );

  // Unsaved changes guard
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e: any) => {
      if (!isDirtyRef.current) return;
      e.preventDefault();
      Alert.alert(
        'Unsaved Changes',
        'You have unsaved changes. Leave without saving?',
        [
          { text: 'Stay', style: 'cancel' },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => navigation.dispatch(e.data.action),
          },
        ]
      );
    });
    return unsubscribe;
  }, [navigation]);

  const allValues = watch();
  const buyMajor = parseFloat(allValues.buying_price) || 0;
  const sellMajor = parseFloat(allValues.selling_price) || 0;
  const margin = calculateProfitMargin(buyMajor, sellMajor);
  const marginPositive = margin.amount >= 0;
  const descriptionStr = allValues.description ?? '';

  const onSubmit = useCallback(async (data: ProductFormValues) => {
    // Inline validation
    const errs = validateForm(data, isEditMode);
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});

    const buying = parseFloat(data.buying_price);
    const selling = parseFloat(data.selling_price);
    const qty = parseFloat(data.quantity);
    const minLevel = parseFloat(data.minimum_stock_level);

    const warnings: string[] = [];
    if (selling < buying) {
      warnings.push('Selling price is lower than buying price — this product will be sold at a loss.');
    }
    if (!isEditMode && qty < minLevel) {
      warnings.push('Initial quantity is below the minimum stock level — a low-stock alert will trigger.');
    }

    const proceed = async () => {
      try {
        const formData = {
          product_name: data.product_name.trim(),
          sku: data.sku.trim() || undefined,
          barcode: data.barcode.trim() || undefined,
          category_id: data.category_id ?? undefined,
          buying_price: buying,
          selling_price: selling,
          currency: data.currency,
          quantity: qty,
          minimum_stock_level: minLevel,
          unit_of_measure: data.unit_of_measure.trim(),
          expiry_date: data.expiry_date.trim() || undefined,
          description: data.description.trim() || undefined,
        };

        if (isEditMode) {
          const { quantity: _qty, ...updates } = formData;
          await updateProduct(productId, currentUser?.id ?? '', updates);
          navigation.goBack();
        } else {
          const newId = await createProduct(
            businessId ?? '',
            currentUser?.id ?? '',
            formData
          );
          reset();
          Alert.alert(
            'Product Created',
            'Product created successfully! What would you like to do next?',
            [
              { text: 'Add Another', onPress: () => reset() },
              {
                text: 'View Product',
                onPress: () =>
                  navigation.navigate('ProductDetail', { productId: newId }),
              },
            ]
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'An error occurred';
        if (msg.toLowerCase().includes('sku')) {
          setFieldErrors((prev) => ({ ...prev, sku: msg }));
        } else {
          Alert.alert('Error', msg);
        }
      }
    };

    if (warnings.length > 0) {
      Alert.alert('Warning', warnings.join('\n\n'), [
        { text: 'Go Back', style: 'cancel' },
        { text: 'Save Anyway', onPress: proceed },
      ]);
    } else {
      await proceed();
    }
  }, [isEditMode, productId, currentUser, businessId, createProduct, updateProduct, navigation, reset]);

  // ---- Responsive row helpers ----
  const RowWrap = useCallback(
    ({ children }: { children: React.ReactNode }) =>
      isTwoColumn ? (
        <View style={styles.twoColRow}>{children}</View>
      ) : (
        <>{children}</>
      ),
    [isTwoColumn]
  );

  const FieldWrap = useCallback(
    ({ children }: { children: React.ReactNode }) =>
      isTwoColumn ? (
        <View style={styles.twoColField}>{children}</View>
      ) : (
        <View style={styles.fieldContainer}>{children}</View>
      ),
    [isTwoColumn]
  );

  if (isEditMode && isLoading && !selectedProduct) {
    return (
      <View style={styles.centeredLoader}>
        <ActivityIndicator color="#3B82F6" size="large" />
      </View>
    );
  }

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
        <SectionTitle title="Basic Information" />

        {/* product_name */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Product Name" required />
          <Controller
            control={control}
            name="product_name"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="e.g. Mazoe Orange 2L"
                placeholderTextColor="#9CA3AF"
                style={[styles.input, fieldErrors.product_name ? styles.inputError : null]}
              />
            )}
          />
          <FieldError message={fieldErrors.product_name} />
        </View>

        <RowWrap>
          {/* SKU */}
          <FieldWrap>
            <FieldLabel label="SKU" />
            <View style={styles.inputRow}>
              <Controller
                control={control}
                name="sku"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="Auto-generated if blank"
                    placeholderTextColor="#9CA3AF"
                    style={[styles.inputFlex, fieldErrors.sku ? styles.inputError : null]}
                    autoCapitalize="characters"
                  />
                )}
              />
              <TouchableOpacity
                onPress={() => setValue('sku', generateSKU(), { shouldDirty: true })}
                style={styles.autoBtn}
              >
                <Text style={styles.autoBtnText}>Auto</Text>
              </TouchableOpacity>
            </View>
            <FieldError message={fieldErrors.sku} />
          </FieldWrap>

          {/* Barcode */}
          <FieldWrap>
            <FieldLabel label="Barcode" />
            <Controller
              control={control}
              name="barcode"
              render={({ field: { onChange, value } }) => (
                <BarcodeInput
                  value={value ?? ''}
                  onChangeText={onChange}
                  onScanPress={() =>
                    navigation.navigate('BarcodeScanner', {
                      mode: 'register',
                      returnScreen: 'ProductForm',
                    })
                  }
                  error={fieldErrors.barcode}
                />
              )}
            />
          </FieldWrap>
        </RowWrap>

        {/* Category */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Category" />
          <Controller
            control={control}
            name="category_id"
            render={({ field: { onChange, value } }) => (
              <CategoryPicker
                businessId={businessId ?? ''}
                selectedCategoryId={value ?? null}
                onSelect={onChange}
              />
            )}
          />
        </View>

        <SectionTitle title="Pricing" />

        <RowWrap>
          {/* buying_price */}
          <FieldWrap>
            <FieldLabel label="Buying Price" required />
            <Controller
              control={control}
              name="buying_price"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  placeholder="0.00"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="decimal-pad"
                  style={[styles.input, fieldErrors.buying_price ? styles.inputError : null]}
                />
              )}
            />
            <FieldError message={fieldErrors.buying_price} />
          </FieldWrap>

          {/* selling_price */}
          <FieldWrap>
            <FieldLabel label="Selling Price" required />
            <Controller
              control={control}
              name="selling_price"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  placeholder="0.00"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="decimal-pad"
                  style={[styles.input, fieldErrors.selling_price ? styles.inputError : null]}
                />
              )}
            />
            <FieldError message={fieldErrors.selling_price} />
          </FieldWrap>
        </RowWrap>

        {/* Profit margin indicator */}
        {(buyMajor > 0 || sellMajor > 0) ? (
          <View style={styles.marginRow}>
            <Text
              style={[
                styles.marginText,
                { color: marginPositive ? '#10B981' : '#EF4444' },
              ]}
            >
              {`Margin: ${margin.percentage.toFixed(2)}% (${marginPositive ? '+' : ''}$${margin.amount.toFixed(2)})`}
            </Text>
          </View>
        ) : null}

        {/* Currency toggle */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Currency" required />
          <Controller
            control={control}
            name="currency"
            render={({ field: { onChange, value } }) => (
              <View style={styles.toggleRow}>
                {(['USD', 'ZWG'] as const).map((cur) => (
                  <TouchableOpacity
                    key={cur}
                    onPress={() => onChange(cur)}
                    style={[
                      styles.toggleBtn,
                      value === cur && styles.toggleBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.toggleBtnText,
                        value === cur && styles.toggleBtnTextActive,
                      ]}
                    >
                      {cur}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          />
        </View>

        <SectionTitle title="Stock" />

        <RowWrap>
          {/* quantity */}
          <FieldWrap>
            <FieldLabel label="Initial Quantity" required />
            {isEditMode ? (
              <View>
                <View style={[styles.input, styles.readOnlyInput]}>
                  <Text style={styles.readOnlyText}>
                    {allValues.quantity} {allValues.unit_of_measure}
                  </Text>
                </View>
                <Text style={styles.readOnlyHint}>
                  Use Adjust Stock to change quantity
                </Text>
              </View>
            ) : (
              <>
                <Controller
                  control={control}
                  name="quantity"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="0"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="decimal-pad"
                      style={[styles.input, fieldErrors.quantity ? styles.inputError : null]}
                    />
                  )}
                />
                <FieldError message={fieldErrors.quantity} />
              </>
            )}
          </FieldWrap>

          {/* minimum_stock_level */}
          <FieldWrap>
            <FieldLabel label="Minimum Stock Level" required />
            <Controller
              control={control}
              name="minimum_stock_level"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  placeholder="0"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="decimal-pad"
                  style={[styles.input, fieldErrors.minimum_stock_level ? styles.inputError : null]}
                />
              )}
            />
            <FieldError message={fieldErrors.minimum_stock_level} />
          </FieldWrap>
        </RowWrap>

        {/* unit_of_measure */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Unit of Measure" required />
          <Controller
            control={control}
            name="unit_of_measure"
            render={({ field: { onChange, value } }) => (
              <View>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  placeholder="units"
                  placeholderTextColor="#9CA3AF"
                  style={[styles.input, fieldErrors.unit_of_measure ? styles.inputError : null]}
                />
                <View style={styles.suggestionsRow}>
                  {UNIT_SUGGESTIONS.map((u) => (
                    <TouchableOpacity
                      key={u}
                      onPress={() => onChange(u)}
                      style={[
                        styles.suggestionPill,
                        value === u && styles.suggestionPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.suggestionPillText,
                          value === u && styles.suggestionPillTextActive,
                        ]}
                      >
                        {u}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          />
          <FieldError message={fieldErrors.unit_of_measure} />
        </View>

        <SectionTitle title="Additional Details" />

        {/* expiry_date */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Expiry Date 📅" />
          <Controller
            control={control}
            name="expiry_date"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="YYYY-MM-DD (e.g. 2025-12-31)"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
            )}
          />
        </View>

        {/* description */}
        <View style={styles.fieldContainer}>
          <FieldLabel label="Description" />
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Optional product description..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={4}
                maxLength={500}
                style={[
                  styles.input,
                  styles.multilineInput,
                  fieldErrors.description ? styles.inputError : null,
                ]}
              />
            )}
          />
          <Text style={styles.charCount}>{descriptionStr.length} / 500</Text>
          <FieldError message={fieldErrors.description} />
        </View>

        {/* Error banner from store */}
        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{error}</Text>
          </View>
        ) : null}

        {/* Submit */}
        <TouchableOpacity
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}
          style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitBtnText}>
              {isEditMode ? '💾 Save Changes' : '+ Create Product'}
            </Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 16 },
  centeredLoader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 16,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 6,
  },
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
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  inputFlex: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2937',
    backgroundColor: '#FFFFFF',
  },
  autoBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#3B82F6',
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  autoBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  fieldError: { fontSize: 12, color: '#EF4444', marginTop: 4 },
  twoColRow: { flexDirection: 'row', gap: 12, marginBottom: 0 },
  twoColField: { flex: 1, marginBottom: 14 },
  marginRow: { marginBottom: 10, paddingHorizontal: 4 },
  marginText: { fontSize: 13, fontWeight: '600' },
  toggleRow: { flexDirection: 'row', gap: 8 },
  toggleBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  toggleBtnActive: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  toggleBtnText: { fontSize: 14, fontWeight: '600', color: '#374151' },
  toggleBtnTextActive: { color: '#FFFFFF' },
  readOnlyInput: { backgroundColor: '#F3F4F6', justifyContent: 'center' },
  readOnlyText: { fontSize: 14, color: '#6B7280' },
  readOnlyHint: { fontSize: 11, color: '#9CA3AF', marginTop: 4, fontStyle: 'italic' },
  suggestionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  suggestionPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  suggestionPillActive: { backgroundColor: '#EFF6FF', borderColor: '#3B82F6' },
  suggestionPillText: { fontSize: 12, color: '#374151' },
  suggestionPillTextActive: { color: '#3B82F6', fontWeight: '600' },
  multilineInput: { height: 100, textAlignVertical: 'top', paddingTop: 10 },
  charCount: { textAlign: 'right', fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  errorBanner: { backgroundColor: '#FEE2E2', borderRadius: 8, padding: 12, marginBottom: 14 },
  errorBannerText: { color: '#B91C1C', fontSize: 13 },
  submitBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});

export default ProductFormScreen;
