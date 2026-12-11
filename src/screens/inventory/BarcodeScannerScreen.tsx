/**
 * BarcodeScannerScreen
 *
 * Phase 4 — Wave 4: Inventory Management UI
 *
 * Full-screen barcode scanner using expo-camera.
 * Falls back to a manual text entry when expo-camera is unavailable.
 *
 * Route params: { mode: 'search' | 'register' | 'receive', returnScreen?: string }
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuthStore } from '@/stores/authStore';
import * as barcodeService from '@/services/barcodeService';

// ============================================================================
// OPTIONAL CAMERA IMPORT
// ============================================================================

let CameraView: any = null;
let BarcodeScanningResult: any = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const expoCamera = require('expo-camera');
  CameraView = expoCamera.CameraView ?? expoCamera.Camera;
  BarcodeScanningResult = expoCamera.BarcodeScanningResult;
} catch {
  // expo-camera not installed
}

// ============================================================================
// SCREEN
// ============================================================================

export function BarcodeScannerScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { mode = 'search', returnScreen } = route.params ?? {};

  const { businessId } = useAuthStore();

  const [cameraAvailable] = useState(() => CameraView !== null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const lastScanTimeRef = useRef<number>(0);

  // Request camera permission on mount
  useEffect(() => {
    if (!cameraAvailable) {
      setHasPermission(false);
      return;
    }
    barcodeService.requestCameraPermission().then((granted) => {
      setHasPermission(granted);
    });
  }, [cameraAvailable]);

  const handleBarcode = async (barcodeData: string) => {
    const now = Date.now();
    // Throttle: ignore scans within 1500ms of the last one
    if (now - lastScanTimeRef.current < 1500) return;
    lastScanTimeRef.current = now;

    if (!barcodeService.validateBarcodeFormat(barcodeData)) return;
    if (isProcessing) return;

    setIsProcessing(true);
    try {
      await processBarcode(barcodeData);
    } finally {
      setIsProcessing(false);
    }
  };

  const processBarcode = async (barcode: string) => {
    const bid = businessId ?? '';

    if (mode === 'search') {
      const product = await barcodeService.searchProductByBarcode(bid, barcode);
      if (product) {
        navigation.navigate('ProductDetail', { productId: product.id });
      } else {
        Alert.alert(
          'Product Not Found',
          `No product found with barcode "${barcode}". Would you like to register a new product?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Register',
              onPress: () =>
                navigation.navigate('ProductForm', { scannedBarcode: barcode }),
            },
          ]
        );
      }
      return;
    }

    if (mode === 'register') {
      const product = await barcodeService.searchProductByBarcode(bid, barcode);
      if (product) {
        Alert.alert(
          'Barcode Already Used',
          `This barcode is already assigned to "${product.product_name}". Use it anyway?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Use Anyway',
              onPress: () => {
                const screen = returnScreen ?? 'ProductForm';
                navigation.navigate(screen, { scannedBarcode: barcode });
              },
            },
          ]
        );
      } else {
        const screen = returnScreen ?? 'ProductForm';
        navigation.navigate(screen, { scannedBarcode: barcode });
      }
      return;
    }

    if (mode === 'receive') {
      const product = await barcodeService.searchProductByBarcode(bid, barcode);
      if (product) {
        navigation.navigate('StockReceiving', { productId: product.id });
      } else {
        Alert.alert(
          'Product Not Found',
          `No product found with barcode "${barcode}". Please register it first.`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Register',
              onPress: () =>
                navigation.navigate('ProductForm', { scannedBarcode: barcode }),
            },
          ]
        );
      }
    }
  };

  // ---- Camera not available → manual fallback ----
  if (!cameraAvailable || hasPermission === false) {
    return (
      <View style={styles.fallbackContainer}>
        <Text style={styles.fallbackTitle}>Camera not available</Text>
        <Text style={styles.fallbackSubtitle}>Enter barcode manually:</Text>
        <TextInput
          value={manualBarcode}
          onChangeText={setManualBarcode}
          placeholder="Barcode..."
          placeholderTextColor="#9CA3AF"
          style={styles.manualInput}
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          onPress={() => {
            if (manualBarcode.trim()) {
              handleBarcode(manualBarcode.trim());
            }
          }}
          disabled={isProcessing || manualBarcode.trim().length === 0}
          style={[
            styles.confirmBtn,
            (isProcessing || manualBarcode.trim().length === 0) && styles.confirmBtnDisabled,
          ]}
        >
          {isProcessing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.confirmBtnText}>Confirm</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.cancelBtn}
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ---- Waiting for permission ----
  if (hasPermission === null) {
    return (
      <View style={styles.fallbackContainer}>
        <ActivityIndicator color="#3B82F6" size="large" />
        <Text style={styles.fallbackSubtitle}>Requesting camera permission…</Text>
      </View>
    );
  }

  // ---- Full camera view ----
  return (
    <View style={styles.cameraContainer}>
      <CameraView
        style={StyleSheet.absoluteFill}
        onBarcodeScanned={(result: any) => {
          const data = result?.data ?? result?.nativeEvent?.data;
          if (data) handleBarcode(data);
        }}
        flashMode={flashEnabled ? 'torch' : 'off'}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'],
        }}
      />

      {/* Close button */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.closeBtn}
      >
        <Text style={styles.closeBtnText}>✕</Text>
      </TouchableOpacity>

      {/* Flash toggle */}
      <TouchableOpacity
        onPress={() => setFlashEnabled((v) => !v)}
        style={styles.flashBtn}
      >
        <Text style={styles.flashBtnText}>{flashEnabled ? '🔦 On' : '🔦 Off'}</Text>
      </TouchableOpacity>

      {/* Viewfinder overlay */}
      <View style={styles.viewfinderOverlay}>
        <View style={styles.viewfinder} />
        <Text style={styles.scanningText}>
          {isProcessing ? 'Processing…' : 'Scanning…'}
        </Text>
      </View>

      {isProcessing && (
        <View style={styles.processingOverlay}>
          <ActivityIndicator color="#FFFFFF" size="large" />
        </View>
      )}
    </View>
  );
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  closeBtn: {
    position: 'absolute',
    top: 48,
    left: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  flashBtn: {
    position: 'absolute',
    top: 48,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  viewfinderOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewfinder: {
    width: 260,
    height: 160,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 12,
  },
  scanningText: {
    marginTop: 20,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  fallbackTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  fallbackSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
    textAlign: 'center',
  },
  manualInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1F2937',
    backgroundColor: '#FFFFFF',
    marginBottom: 14,
    textAlign: 'center',
  },
  confirmBtn: {
    width: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 10,
  },
  confirmBtnDisabled: { opacity: 0.5 },
  confirmBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  cancelBtn: {
    width: '100%',
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelBtnText: { color: '#6B7280', fontSize: 14, fontWeight: '600' },
});

export default BarcodeScannerScreen;
