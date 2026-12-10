/**
 * Splash Screen Component
 * 
 * Initial screen displayed on app startup
 * Shows branding and transitions to auth or dashboard based on registration state
 */

import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useAuthStore } from '@/stores';
import { SPLASH_DURATION_MS, APP_NAME } from '@/constants';

interface SplashScreenProps {
  onNavigationReady?: (isRegistered: boolean) => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onNavigationReady }) => {
  useEffect(() => {
    const handleSplashTimeout = async () => {
      try {
        // Check if business owner has been registered
        const isRegistered = await useAuthStore.getState().checkRegistrationState();
        
        console.log('[SPLASH] Registration state checked:', isRegistered);
        
        // Notify parent component about navigation target
        onNavigationReady?.(isRegistered);
      } catch (error) {
        console.error('[SPLASH] Error checking registration state:', error);
        // Default to login screen on error
        onNavigationReady?.(true);
      }
    };

    // Set timeout for splash screen duration
    const timer = setTimeout(handleSplashTimeout, SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, [onNavigationReady]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#14A085', // primary-500
        justifyContent: 'center',
        alignItems: 'center',
      }}
      className=\"flex-1 justify-center items-center bg-primary-500\"
    >
      {/* Logo/Branding Container */}
      <View style={{ marginBottom: 32, alignItems: 'center' }}>
        {/* App Icon Placeholder */}
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 20,
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 24,
          }}
        >
          <Text
            style={{
              fontSize: 40,
              fontWeight: '700',
              color: '#FFFFFF',
            }}
          >
            T
          </Text>
        </View>

        {/* App Name */}
        <Text
          style={{
            fontSize: 32,
            fontWeight: '700',
            color: '#FFFFFF',
            marginBottom: 8,
          }}
          className=\"text-h1 text-white\"
        >
          {APP_NAME}
        </Text>

        {/* Tagline */}
        <Text
          style={{
            fontSize: 14,
            fontWeight: '400',
            color: 'rgba(255, 255, 255, 0.8)',
            textAlign: 'center',
          }}
          className=\"text-body-sm text-white opacity-80\"
        >
          Business Management Simplified
        </Text>
      </View>

      {/* Loading Indicator */}
      <View style={{ marginTop: 48 }}>
        <ActivityIndicator size=\"large\" color=\"#FFFFFF\" />
      </View>

      {/* Version/Info */}
      <View
        style={{
          position: 'absolute',
          bottom: 32,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: '500',
            color: 'rgba(255, 255, 255, 0.6)',
          }}
          className=\"text-caption text-white opacity-60\"
        >
          Offline First • v1.0.0
        </Text>
      </View>
    </View>
  );
};

export default SplashScreen;
