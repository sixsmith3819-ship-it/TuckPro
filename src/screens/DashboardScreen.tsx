/**
 * Dashboard Screen
 * 
 * Main dashboard after authentication
 * Shows responsive layout with navigation
 */

import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useBreakpoint } from '@/hooks';
import { useAuthStore } from '@/stores';
import { ResponsiveContainer } from '@/components/layouts';
import { ResponsiveCard } from '@/components/cards';
import { BottomNavigation, SideNavigation } from '@/components/navigation';

interface DashboardScreenProps {
  onLogout?: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ onLogout }) => {
  const { currentBreakpoint, isMobile } = useBreakpoint();
  const { currentUser, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    onLogout?.();
  };

  // Navigation items for both mobile and tablet
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', onPress: () => {} },
    { id: 'sales', label: 'Sales', onPress: () => {} },
    { id: 'products', label: 'Products', onPress: () => {} },
    { id: 'inventory', label: 'Inventory', onPress: () => {} },
    { id: 'reports', label: 'Reports', onPress: () => {} },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      {/* Responsive Navigation */}
      {isMobile ? (
        <>
          {/* Mobile Layout */}
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingBottom: 80 }}
            className=\"flex-1 bg-gray-50\"
          >
            <ResponsiveContainer>
              <View style={{ paddingVertical: 24 }}>
                {/* Header */}
                <View style={{ marginBottom: 24 }}>
                  <Text
                    style={{ fontSize: 28, fontWeight: '700', color: '#14A085' }}
                    className=\"text-h2 text-primary-600\"
                  >
                    Dashboard
                  </Text>
                  <Text
                    style={{ fontSize: 14, fontWeight: '400', color: '#4B5563', marginTop: 8 }}
                    className=\"text-body-sm text-gray-600\"
                  >
                    Welcome back, {currentUser?.name || 'User'}
                  </Text>
                </View>

                {/* Stats Cards */}
                <View style={{ marginBottom: 24 }}>
                  <ResponsiveCard>
                    <Text style={{ fontSize: 12, fontWeight: '500', color: '#4B5563' }} className=\"text-caption text-gray-600\">
                      Today's Sales
                    </Text>
                    <Text style={{ fontSize: 24, fontWeight: '700', color: '#14A085', marginTop: 8 }} className=\"text-h3 text-primary-600\">
                      \.00
                    </Text>
                  </ResponsiveCard>
                </View>

                {/* Quick Actions */}
                <View style={{ marginBottom: 24 }}>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: '#1F2937', marginBottom: 12 }} className=\"text-body-md font-semibold text-gray-800\">
                    Quick Actions
                  </Text>
                  <TouchableOpacity
                    style={{
                      backgroundColor: '#14A085',
                      borderRadius: 8,
                      padding: 14,
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                    className=\"bg-primary-500 rounded-lg p-4\"
                  >
                    <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }} className=\"text-button text-white\">
                      Record Sale
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{
                      backgroundColor: '#E5E7EB',
                      borderRadius: 8,
                      padding: 14,
                      alignItems: 'center',
                    }}
                    className=\"bg-gray-200 rounded-lg p-4\"
                  >
                    <Text style={{ color: '#1F2937', fontSize: 16, fontWeight: '600' }} className=\"text-button text-gray-800\">
                      View Products
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Logout Button */}
                <TouchableOpacity
                  onPress={handleLogout}
                  style={{
                    borderWidth: 1,
                    borderColor: '#E5E7EB',
                    borderRadius: 8,
                    padding: 14,
                    alignItems: 'center',
                  }}
                  className=\"border border-gray-200 rounded-lg p-4\"
                >
                  <Text style={{ color: '#EF4444', fontSize: 16, fontWeight: '600' }} className=\"text-button text-error\">
                    Logout
                  </Text>
                </TouchableOpacity>
              </View>
            </ResponsiveContainer>
          </ScrollView>

          {/* Mobile Bottom Navigation */}
          <BottomNavigation items={navItems} activeId=\"dashboard\" />
        </>
      ) : (
        <>
          {/* Tablet Layout */}
          <View style={{ flex: 1, flexDirection: 'row' }}>
            {/* Sidebar Navigation */}
            <SideNavigation items={navItems} activeId=\"dashboard\" width={256} />

            {/* Main Content */}
            <ScrollView
              style={{ flex: 1 }}
              className=\"flex-1 bg-gray-50\"
            >
              <ResponsiveContainer>
                <View style={{ paddingVertical: 32 }}>
                  {/* Header */}
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 32,
                    }}
                  >
                    <View>
                      <Text
                        style={{ fontSize: 32, fontWeight: '700', color: '#14A085' }}
                        className=\"text-h1 text-primary-600\"
                      >
                        Dashboard
                      </Text>
                      <Text
                        style={{ fontSize: 16, fontWeight: '400', color: '#4B5563', marginTop: 8 }}
                        className=\"text-body-md text-gray-600\"
                      >
                        Welcome back, {currentUser?.name || 'User'}
                      </Text>
                    </View>

                    {/* Logout */}
                    <TouchableOpacity
                      onPress={handleLogout}
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 8,
                        borderRadius: 8,
                        backgroundColor: '#FEE2E2',
                      }}
                      className=\"bg-red-100 rounded-lg px-4 py-2\"
                    >
                      <Text style={{ color: '#DC2626', fontWeight: '600' }} className=\"text-body-sm text-red-700\">
                        Logout
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Stats Grid */}
                  <View style={{ flexDirection: 'row', marginBottom: 24, gap: 16 }}>
                    <View style={{ flex: 1 }}>
                      <ResponsiveCard>
                        <Text style={{ fontSize: 12, fontWeight: '500', color: '#4B5563' }} className=\"text-caption text-gray-600\">
                          Today's Sales
                        </Text>
                        <Text style={{ fontSize: 32, fontWeight: '700', color: '#14A085', marginTop: 8 }} className=\"text-h1 text-primary-600\">
                          \.00
                        </Text>
                      </ResponsiveCard>
                    </View>
                    <View style={{ flex: 1 }}>
                      <ResponsiveCard>
                        <Text style={{ fontSize: 12, fontWeight: '500', color: '#4B5563' }} className=\"text-caption text-gray-600\">
                          Products
                        </Text>
                        <Text style={{ fontSize: 32, fontWeight: '700', color: '#14A085', marginTop: 8 }} className=\"text-h1 text-primary-600\">
                          0
                        </Text>
                      </ResponsiveCard>
                    </View>
                    <View style={{ flex: 1 }}>
                      <ResponsiveCard>
                        <Text style={{ fontSize: 12, fontWeight: '500', color: '#4B5563' }} className=\"text-caption text-gray-600\">
                          Low Stock
                        </Text>
                        <Text style={{ fontSize: 32, fontWeight: '700', color: '#F59E0B', marginTop: 8 }} className=\"text-h1 text-warning\">
                          0
                        </Text>
                      </ResponsiveCard>
                    </View>
                  </View>

                  {/* Quick Actions */}
                  <View style={{ marginBottom: 32 }}>
                    <Text style={{ fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 16 }} className=\"text-body-lg font-semibold text-gray-800\">
                      Quick Actions
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 16 }}>
                      <TouchableOpacity
                        style={{
                          flex: 1,
                          backgroundColor: '#14A085',
                          borderRadius: 8,
                          padding: 16,
                          alignItems: 'center',
                        }}
                        className=\"flex-1 bg-primary-500 rounded-lg p-4\"
                      >
                        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }} className=\"text-button text-white\">
                          Record Sale
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={{
                          flex: 1,
                          backgroundColor: '#E5E7EB',
                          borderRadius: 8,
                          padding: 16,
                          alignItems: 'center',
                        }}
                        className=\"flex-1 bg-gray-200 rounded-lg p-4\"
                      >
                        <Text style={{ color: '#1F2937', fontSize: 16, fontWeight: '600' }} className=\"text-button text-gray-800\">
                          Add Product
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </ResponsiveContainer>
            </ScrollView>
          </View>
        </>
      )}
    </View>
  );
};

export default DashboardScreen;
