/**
 * Login Screen
 * 
 * Screen for user authentication
 */

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useAuthStore } from '@/stores';
import { ResponsiveContainer } from '@/components/layouts';
import { ResponsiveCard } from '@/components/cards';

interface LoginScreenProps {
  onLoginSuccess?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, loginError } = useAuthStore();

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter username and password');
      return;
    }

    setIsLoading(true);
    try {
      await login({ username, password });
      Alert.alert('Success', 'Login successful!');
      onLoginSuccess?.();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView className=\"flex-1 bg-gray-50\">
      <ResponsiveContainer>
        <View style={{ paddingVertical: 32 }}>
          {/* Header */}
          <View style={{ marginBottom: 32, alignItems: 'center' }}>
            <Text
              style={{ fontSize: 28, fontWeight: '700', color: '#14A085', marginBottom: 8 }}
              className=\"text-h2 text-primary-600\"
            >
              Welcome Back
            </Text>
            <Text
              style={{ fontSize: 14, fontWeight: '400', color: '#4B5563' }}
              className=\"text-body-sm text-gray-600\"
            >
              Sign in to your account
            </Text>
          </View>

          {/* Login Card */}
          <ResponsiveCard>
            {/* Username/Phone */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{ fontSize: 14, fontWeight: '600', color: '#1F2937', marginBottom: 8 }}
                className=\"text-body-sm font-semibold text-gray-800\"
              >
                Username or Phone
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: '#E5E7EB',
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 16,
                  color: '#1F2937',
                }}
                placeholder=\"john_doe or +27812345678\"
                value={username}
                onChangeText={setUsername}
                editable={!isLoading}
              />
            </View>

            {/* Password */}
            <View style={{ marginBottom: 24 }}>
              <Text
                style={{ fontSize: 14, fontWeight: '600', color: '#1F2937', marginBottom: 8 }}
                className=\"text-body-sm font-semibold text-gray-800\"
              >
                Password
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: '#E5E7EB',
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 16,
                  color: '#1F2937',
                }}
                placeholder=\"Enter password\"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                editable={!isLoading}
              />
            </View>

            {/* Error Message */}
            {loginError && (
              <View style={{ backgroundColor: '#FEE2E2', padding: 12, borderRadius: 8, marginBottom: 16 }}>
                <Text style={{ color: '#DC2626', fontSize: 14 }} className=\"text-body-sm text-error\">
                  {loginError}
                </Text>
              </View>
            )}

            {/* Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={isLoading}
              style={{
                backgroundColor: '#14A085',
                borderRadius: 8,
                padding: 14,
                alignItems: 'center',
                marginBottom: 12,
                opacity: isLoading ? 0.6 : 1,
              }}
              className=\"bg-primary-500 rounded-lg p-4 items-center\"
            >
              <Text
                style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}
                className=\"text-button text-white\"
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Text>
            </TouchableOpacity>

            {/* Forgot Password Link */}
            <TouchableOpacity style={{ alignItems: 'center' }}>
              <Text
                style={{ color: '#14A085', fontSize: 14, fontWeight: '500' }}
                className=\"text-body-sm text-primary-600\"
              >
                Forgot Password?
              </Text>
            </TouchableOpacity>
          </ResponsiveCard>
        </View>
      </ResponsiveContainer>
    </ScrollView>
  );
};

export default LoginScreen;
