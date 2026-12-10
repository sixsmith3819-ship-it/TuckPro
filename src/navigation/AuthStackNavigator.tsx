/**
 * Auth Stack Navigator
 * 
 * Navigation stack for registration and login flows
 */

import React, { useState } from 'react';
import { View } from 'react-native';
import { RegistrationScreen, LoginScreen } from '@/screens';

type AuthScreen = 'registration' | 'login';

export const AuthStackNavigator: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<AuthScreen>('registration');

  const handleRegistrationComplete = () => {
    console.log('[NAV] Registration complete, moving to login');
    setCurrentScreen('login');
  };

  const handleLoginSuccess = () => {
    console.log('[NAV] Login success');
    // Will be handled by parent through auth store
  };

  return (
    <View style={{ flex: 1 }}>
      {currentScreen === 'registration' ? (
        <RegistrationScreen onRegistrationComplete={handleRegistrationComplete} />
      ) : (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      )}
    </View>
  );
};

export default AuthStackNavigator;
