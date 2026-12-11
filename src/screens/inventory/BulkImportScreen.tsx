/**
 * BulkImportScreen
 *
 * Phase 4 — Wave 4: Inventory Management UI
 *
 * 4-step CSV import wizard.
 * Step 1: File selection
 * Step 2: Column mapping
 * Step 3: Validation preview
 * Step 4: Import progress and summary
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '@/stores/authStore';
import * as importService from '@/services/importService';
import type { CSVData, ColumnMapping, ImportResult } from '@/types/inventory';

// ============================================================================
// TYPES
// ============================================================================

type Step = 1 | 2 | 3 | 4;

const REQUIRED_FIELDS = ['product_name', 'buying_price', 'selling_price', 'currency', 'quantity'];
const ALL_PRODUCT_FIELDS = [
  'product_name', 'sku', 'barcode', 'category_name',
  'selling_price', 'buying_price', 'quantity', 'currency',
  'minimum_stock_level', 'unit_of_measure', 'expiry_date', 'description',
];

// ============================================================================
// STEP INDICATOR
// ============================================================================

function StepIndicator({ current, total }: { current: Step; total: number }) {
  return (
    <View style={styles.stepRow}>
      {Array.from({ length: total }, (_, i) => i + 1).map((s) => (
        <React.Fragment key={s}>
          <View
            style={[
              styles.stepDot,
              s === current && styles.stepDotActive,
              s < current && styles.stepDotDone,
            ]}
          >
            <Text
              style={[
                styles.stepDotText,
                (s === current || s < current) && { color: '#FFFFFF' },
              ]}
            >
              {s < current ? '✓' : String(s)}
            </Text>
          </View>
          {s < total && (
            <View style={[styles.stepLine, s < current && styles.stepLineDone]} />
          )}
        </React.Fragment>
      ))}
    </View>
  );
}

// ============================================================================
// SCREEN
// ============================================================================

export function BulkImportScreen() {
  const navigation = useNavigation<any>();
  const { businessId, currentUser } = useAuthStore();

  const [step, setStep] = useState<Step>(1);
  const [fileUri, setFileUri] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [csvData, setCsvData] = useState<CSVData | null>(null);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>({});
  const [skipWarnings, setSkipWarnings] = useState(false);
  const [autoCreateCategories, setAutoCreateCategories] = useState(true);

  // Validation results per row
  const [rowValidations, setRowValidations] = useState<
    Array<{ rowNumber: number; status: 'ok' | 'warning' | 'error'; message: string }>
  >([]);
  const [validCount, setValidCount] = useState(0);
  const [warningCount, setWarningCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);

  // Import progress
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [importProgress, setImportProgress] = useState(0);
  const [isImporting, setIsImporting] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  // ---- STEP 1: File selection ----

  const handleSelectFile = useCallback(async () => {
    setIsLoading(true);
    try {
      const uri = await importService.selectCSVFile();
      if (!uri) return;
      setFileUri(uri);
      // Extract filename from URI
      const parts = uri.split('/');
      setFileName(parts[parts.length - 1] ?? 'import.csv');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to select file');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleDownloadSample = useCallback(() => {
    const sample = importService.generateSampleCSV();
    Alert.alert('Sample CSV', sample, [{ text: 'OK' }]);
  }, []);

  const handleStep1Next = useCallback(async () => {
    if (!fileUri) return;
    setIsLoading(true);
    try {
      const data = await importService.parseCSVFile(fileUri);
      setCsvData(data);
      const autoMapping = importService.autoMapColumns(data.headers);
      setColumnMapping(autoMapping);
      setStep(2);
    } catch (err) {
      Alert.alert('Parse Error', err instanceof Error ? err.message : 'Failed to parse file');
    } finally {
      setIsLoading(false);
    }
  }, [fileUri]);

  // ---- STEP 2: Column mapping ----

  const handleMappingChange = useCallback((csvCol: string, field: string | null) => {
    setColumnMapping((prev) => {
      const updated = { ...prev };
      if (field === null || field === '') {
        delete updated[csvCol];
      } else {
        updated[csvCol] = field;
      }
      return updated;
    });
  }, []);

  const isMappingComplete = useCallback(() => {
    if (!csvData) return false;
    return REQUIRED_FIELDS.every((f) =>
      Object.values(columnMapping).includes(f)
    );
  }, [csvData, columnMapping]);

  const handleStep2Next = useCallback(() => {
    if (!csvData) return;

    // Run validation on all rows
    const results: typeof rowValidations = [];
    let valid = 0;
    let warnings = 0;
    let errors = 0;

    for (const row of csvData.rows) {
      const v = importService.validateCSVRow(row.data, columnMapping);
      if (!v.isValid) {
        results.push({ rowNumber: row.rowNumber, status: 'error', message: v.errors.join('; ') });
        errors++;
      } else if (v.warnings.length > 0) {
        results.push({ rowNumber: row.rowNumber, status: 'warning', message: v.warnings.join('; ') });
        warnings++;
        valid++;
      } else {
        results.push({ rowNumber: row.rowNumber, status: 'ok', message: 'Valid' });
        valid++;
      }
    }

    setRowValidations(results);
    setValidCount(valid);
    setWarningCount(warnings);
    setErrorCount(errors);
    setStep(3);
  }, [csvData, columnMapping]);

  // ---- STEP 3: Validation preview ----

  const importableCount = skipWarnings ? validCount : validCount - warningCount;

  const handleImport = useCallback(async () => {
    if (!csvData) return;
    setIsImporting(true);
    setImportProgress(0);
    setStep(4);

    try {
      const result = await importService.importProducts(
        businessId ?? '',
        currentUser?.id ?? '',
        csvData.rows,
        columnMapping,
        { skipWarnings, autoCreateCategories },
        (current, total) => {
          setImportProgress(Math.round((current / total) * 100));
        }
      );
      setImportResult(result);
    } catch (err) {
      Alert.alert('Import Error', err instanceof Error ? err.message : 'Import failed');
    } finally {
      setIsImporting(false);
    }
  }, [csvData, columnMapping, skipWarnings, autoCreateCategories, businessId, currentUser]);

  // ---- RENDER ----

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StepIndicator current={step} total={4} />

      {/* ===== STEP 1: File Selection ===== */}
      {step === 1 && (
        <View>
          <Text style={styles.stepTitle}>Select CSV File</Text>

          <TouchableOpacity onPress={handleSelectFile} style={styles.uploadArea}>
            <Text style={styles.uploadIcon}>📄</Text>
            <Text style={styles.uploadText}>
              {fileUri ? fileName : 'Tap to browse files'}
            </Text>
            {fileUri ? (
              <Text style={styles.uploadSubtext}>File selected ✓</Text>
            ) : (
              <Text style={styles.uploadSubtext}>CSV or plain text, max 5 MB</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={handleDownloadSample} style={styles.sampleBtn}>
            <Text style={styles.sampleBtnText}>📥 View Sample CSV</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleStep1Next}
            disabled={!fileUri || isLoading}
            style={[styles.nextBtn, (!fileUri || isLoading) && styles.disabledBtn]}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.nextBtnText}>Next →</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* ===== STEP 2: Column Mapping ===== */}
      {step === 2 && csvData && (
        <View>
          <Text style={styles.stepTitle}>Map Columns</Text>
          <Text style={styles.stepSubtitle}>
            {csvData.headers.length} column(s) detected. Required fields: product_name, buying_price, selling_price, currency, quantity.
          </Text>

          {csvData.headers.map((header) => (
            <View key={header} style={styles.mappingRow}>
              <Text style={styles.csvColumnLabel} numberOfLines={1}>
                {header}
              </Text>
              <Text style={styles.mappingArrow}>→</Text>
              <TouchableOpacity
                onPress={() => {
                  Alert.alert(
                    `Map "${header}"`,
                    'Select the product field this column maps to:',
                    [
                      { text: '(ignore)', onPress: () => handleMappingChange(header, null) },
                      ...ALL_PRODUCT_FIELDS.map((f) => ({
                        text: f,
                        onPress: () => handleMappingChange(header, f),
                      })),
                    ]
                  );
                }}
                style={styles.fieldSelector}
              >
                <Text
                  style={[
                    styles.fieldSelectorText,
                    !columnMapping[header] && { color: '#9CA3AF' },
                  ]}
                >
                  {columnMapping[header] ?? '(ignore)'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Preview of first 3 rows */}
          {csvData.rows.slice(0, 3).map((row) => (
            <View key={row.rowNumber} style={styles.previewRow}>
              <Text style={styles.previewRowNum}>Row {row.rowNumber}:</Text>
              {Object.keys(columnMapping).map((col) => (
                <Text key={col} style={styles.previewCell}>
                  {columnMapping[col]}: {row.data[col] ?? '—'}
                </Text>
              ))}
            </View>
          ))}

          <View style={styles.navRow}>
            <TouchableOpacity onPress={() => setStep(1)} style={styles.backBtn}>
              <Text style={styles.backBtnText}>← Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleStep2Next}
              disabled={!isMappingComplete()}
              style={[styles.nextBtn, !isMappingComplete() && styles.disabledBtn]}
            >
              <Text style={styles.nextBtnText}>Validate →</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ===== STEP 3: Validation Preview ===== */}
      {step === 3 && (
        <View>
          <Text style={styles.stepTitle}>Validation Preview</Text>

          <View style={styles.validationSummary}>
            <View style={styles.validationStat}>
              <Text style={[styles.validationNum, { color: '#10B981' }]}>{validCount}</Text>
              <Text style={styles.validationLabel}>Valid</Text>
            </View>
            <View style={styles.validationStat}>
              <Text style={[styles.validationNum, { color: '#F59E0B' }]}>{warningCount}</Text>
              <Text style={styles.validationLabel}>Warnings</Text>
            </View>
            <View style={styles.validationStat}>
              <Text style={[styles.validationNum, { color: '#EF4444' }]}>{errorCount}</Text>
              <Text style={styles.validationLabel}>Errors</Text>
            </View>
          </View>

          {/* Options */}
          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>Import rows with warnings</Text>
            <Switch value={skipWarnings} onValueChange={setSkipWarnings} />
          </View>
          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>Auto-create missing categories</Text>
            <Switch value={autoCreateCategories} onValueChange={setAutoCreateCategories} />
          </View>

          {/* Row status list */}
          <FlatList
            data={rowValidations}
            keyExtractor={(item) => String(item.rowNumber)}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.rowValidationItem}>
                <Text
                  style={[
                    styles.rowStatusIcon,
                    item.status === 'ok' && { color: '#10B981' },
                    item.status === 'warning' && { color: '#F59E0B' },
                    item.status === 'error' && { color: '#EF4444' },
                  ]}
                >
                  {item.status === 'ok' ? '✓' : item.status === 'warning' ? '⚠' : '✗'}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowNumText}>Row {item.rowNumber}</Text>
                  {item.status !== 'ok' && (
                    <Text style={styles.rowIssueText}>{item.message}</Text>
                  )}
                </View>
              </View>
            )}
          />

          <View style={styles.navRow}>
            <TouchableOpacity onPress={() => setStep(2)} style={styles.backBtn}>
              <Text style={styles.backBtnText}>← Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleImport}
              disabled={importableCount === 0}
              style={[styles.nextBtn, importableCount === 0 && styles.disabledBtn]}
            >
              <Text style={styles.nextBtnText}>
                {`Import ${importableCount} Row${importableCount !== 1 ? 's' : ''} →`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ===== STEP 4: Import Progress ===== */}
      {step === 4 && (
        <View>
          <Text style={styles.stepTitle}>
            {isImporting ? 'Importing…' : 'Import Complete'}
          </Text>

          {isImporting ? (
            <View style={styles.progressContainer}>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${importProgress}%` }]} />
              </View>
              <Text style={styles.progressText}>{importProgress}%</Text>
            </View>
          ) : importResult ? (
            <View>
              <View style={styles.resultCard}>
                <Text style={styles.resultRow}>
                  Total rows: <Text style={styles.resultNum}>{importResult.totalRows}</Text>
                </Text>
                <Text style={[styles.resultRow, { color: '#10B981' }]}>
                  Imported: <Text style={styles.resultNum}>{importResult.imported}</Text>
                </Text>
                <Text style={[styles.resultRow, { color: '#6B7280' }]}>
                  Skipped: <Text style={styles.resultNum}>{importResult.skipped}</Text>
                </Text>
                {importResult.errors.length > 0 && (
                  <Text style={[styles.resultRow, { color: '#EF4444' }]}>
                    Errors: <Text style={styles.resultNum}>{importResult.errors.length}</Text>
                  </Text>
                )}
              </View>

              <View style={styles.navRow}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('ProductList')}
                  style={styles.nextBtn}
                >
                  <Text style={styles.nextBtnText}>View Products</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  style={styles.backBtn}
                >
                  <Text style={styles.backBtnText}>Done</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 16 },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    marginTop: 8,
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: { backgroundColor: '#3B82F6' },
  stepDotDone: { backgroundColor: '#10B981' },
  stepDotText: { fontSize: 13, fontWeight: '700', color: '#6B7280' },
  stepLine: { flex: 1, height: 2, backgroundColor: '#E5E7EB', maxWidth: 40 },
  stepLineDone: { backgroundColor: '#10B981' },
  stepTitle: { fontSize: 20, fontWeight: '700', color: '#1F2937', marginBottom: 8 },
  stepSubtitle: { fontSize: 13, color: '#6B7280', marginBottom: 14 },
  uploadArea: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingVertical: 40,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 14,
  },
  uploadIcon: { fontSize: 36, marginBottom: 8 },
  uploadText: { fontSize: 15, fontWeight: '600', color: '#374151' },
  uploadSubtext: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
  sampleBtn: {
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  sampleBtnText: { fontSize: 14, color: '#374151', fontWeight: '600' },
  nextBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    flex: 1,
  },
  nextBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  disabledBtn: { opacity: 0.4 },
  mappingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  csvColumnLabel: { flex: 1, fontSize: 13, color: '#1F2937', fontWeight: '500' },
  mappingArrow: { fontSize: 14, color: '#9CA3AF', marginHorizontal: 8 },
  fieldSelector: {
    flex: 1.5,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#F9FAFB',
  },
  fieldSelectorText: { fontSize: 12, color: '#3B82F6', fontWeight: '600' },
  previewRow: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 8,
    marginBottom: 6,
  },
  previewRowNum: { fontSize: 11, fontWeight: '700', color: '#374151', marginBottom: 2 },
  previewCell: { fontSize: 11, color: '#6B7280' },
  navRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  backBtn: {
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    flex: 1,
  },
  backBtnText: { color: '#374151', fontWeight: '600', fontSize: 15 },
  validationSummary: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 16,
    marginBottom: 14,
    gap: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  validationStat: { flex: 1, alignItems: 'center' },
  validationNum: { fontSize: 24, fontWeight: '700' },
  validationLabel: { fontSize: 11, color: '#6B7280', marginTop: 2 },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  optionLabel: { fontSize: 13, color: '#374151', flex: 1, marginRight: 8 },
  rowValidationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  rowStatusIcon: { fontSize: 16, marginRight: 8, fontWeight: '700' },
  rowNumText: { fontSize: 12, fontWeight: '600', color: '#374151' },
  rowIssueText: { fontSize: 11, color: '#6B7280', marginTop: 1 },
  progressContainer: { alignItems: 'center', marginVertical: 32 },
  progressBarBg: {
    width: '100%',
    height: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: { height: 12, backgroundColor: '#3B82F6', borderRadius: 6 },
  progressText: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  resultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  resultRow: { fontSize: 14, color: '#374151' },
  resultNum: { fontWeight: '700' },
});

export default BulkImportScreen;
