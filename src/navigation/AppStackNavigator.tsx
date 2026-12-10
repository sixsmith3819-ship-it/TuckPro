/**
 * App Stack Navigator
 * 
 * Navigation stack for authenticated app experience
 */

import React from 'react';
import { View } from 'react-native';
import { useAuthStore } from '@/stores';
import { DashboardScreen } from '@/screens';

export const AppStackNavigator: React.FC = () => {
  const { logout } = useAuthStore();

  const handleLogout = () => {
    console.log('[NAV] User logged out');
    logout();
  };

  return (
    <View style={{ flex: 1 }}>
      <DashboardScreen onLogout={handleLogout} />
    </View>
  );
};

export default AppStackNavigator;
