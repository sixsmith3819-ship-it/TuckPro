/**
 * Registration Screen
 * 
 * Screen for new business owner registration
 */

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useAuthStore } from '@/stores';
import { ResponsiveContainer } from '@/components/layouts';
import { ResponsiveForm } from '@/components/forms';
import { ResponsiveCard } from '@/components/cards';

interface RegistrationScreenProps {
  onRegistrationComplete?: () => void;
}

export const RegistrationScreen: React.FC<RegistrationScreenProps> = ({ 
  onRegistrationComplete 
}) => {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register, loginError } = useAuthStore();

  const handleRegister = async () => {
    if (!name.trim() || !username.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      await register({ name, username, password, confirmPassword });
      Alert.alert('Success', 'Registration successful! Please log in.');
      onRegistrationComplete?.();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Registration failed');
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
              Create Account
            </Text>
            <Text
              style={{ fontSize: 14, fontWeight: '400', color: '#4B5563' }}
              className=\"text-body-sm text-gray-600\"
            >
              Register as business owner
            </Text>
          </View>

          {/* Form Card */}
          <ResponsiveCard>
            <ResponsiveForm gap={16}>
              {/* Full Name */}
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{ fontSize: 14, fontWeight: '600', color: '#1F2937', marginBottom: 8 }}
                  className=\"text-body-sm font-semibold text-gray-800\"
                >
                  Full Name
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
                  placeholder=\"John Doe\"
                  value={name}
                  onChangeText={setName}
                  editable={!isLoading}
                />
              </View>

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
              <View style={{ marginBottom: 16 }}>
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

              {/* Confirm Password */}
              <View style={{ marginBottom: 24 }}>
                <Text
                  style={{ fontSize: 14, fontWeight: '600', color: '#1F2937', marginBottom: 8 }}
                  className=\"text-body-sm font-semibold text-gray-800\"
                >
                  Confirm Password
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
                  placeholder=\"Confirm password\"
                  secureTextEntry
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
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

              {/* Register Button */}
              <TouchableOpacity
                onPress={handleRegister}
                disabled={isLoading}
                style={{
                  backgroundColor: '#14A085',
                  borderRadius: 8,
                  padding: 14,
                  alignItems: 'center',
                  opacity: isLoading ? 0.6 : 1,
                }}
                className=\"bg-primary-500 rounded-lg p-4 items-center\"
              >
                <Text
                  style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}
                  className=\"text-button text-white\"
                >
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                </Text>
              </TouchableOpacity>
            </ResponsiveForm>
          </ResponsiveCard>
        </View>
      </ResponsiveContainer>
    </ScrollView>
  );
};

export default RegistrationScreen;
