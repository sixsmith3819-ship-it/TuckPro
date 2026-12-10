/**
 * Splash Stack Navigator
 * 
 * Navigation stack for splash screen
 */

import React from 'react';
import { View } from 'react-native';
import { SplashScreen } from '@/screens';

export const SplashStackNavigator: React.FC = () => {
  const handleNavigationReady = (isRegistered: boolean) => {
    console.log('[NAV] Splash complete, isRegistered:', isRegistered);
    // Navigation update will happen through store updates in parent
  };

  return (
    <View style={{ flex: 1 }}>
      <SplashScreen onNavigationReady={handleNavigationReady} />
    </View>
  );
};

export default SplashStackNavigator;
