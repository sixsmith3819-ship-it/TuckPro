/**
 * Root Navigation
 * 
 * Main navigation orchestrator that switches between auth and app flows
 */

import React from 'react';
import { useAuthStore } from '@/stores';
import { SplashScreenNavigator } from './SplashStackNavigator';
import { AuthStackNavigator } from './AuthStackNavigator';
import { AppStackNavigator } from './AppStackNavigator';

interface RootNavigatorProps {
  isRegistered?: boolean;
}

export const RootNavigator: React.FC<RootNavigatorProps> = ({ isRegistered = false }) => {
  const { isAuthenticated } = useAuthStore();

  // Render appropriate navigation stack based on app state
  if (!isAuthenticated && !isRegistered) {
    return <SplashScreenNavigator />;
  }

  if (!isAuthenticated && isRegistered) {
    return <AuthStackNavigator />;
  }

  return <AppStackNavigator />;
};

export default RootNavigator;
