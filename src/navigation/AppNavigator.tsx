import {
  NavigationContainer,
  type LinkingOptions,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect, useMemo } from 'react';
import { Platform } from 'react-native';
import { LoadingView } from '../components/LoadingView';
import { useAuth } from '../context/AuthContext';
import { DashboardScreen } from '../screens/DashboardScreen';
import { LoginScreen } from '../screens/LoginScreen';

export type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { status, isAuthenticated, user } = useAuth();
  const canAccessDashboard = isAuthenticated && user !== null;

  useEffect(() => {
    if (Platform.OS !== 'web' || status === 'initializing') {
      return;
    }

    if (typeof window !== 'undefined' && window.history?.replaceState) {
      if (!canAccessDashboard && window.location.pathname !== '/') {
        window.history.replaceState(null, '', '/');
      } else if (canAccessDashboard && window.location.pathname === '/') {
        window.history.replaceState(null, '', '/dashboard');
      }
    }
  }, [canAccessDashboard, status]);

  const linking = useMemo<LinkingOptions<RootStackParamList>>(
    () => ({
      prefixes: ['hpplusauth://'],
      config: {
        screens: canAccessDashboard
          ? { Dashboard: 'dashboard' }
          : { Login: '' },
      },
    }),
    [canAccessDashboard],
  );

  if (status === 'initializing') {
    return <LoadingView message="Restoring your HB+ session..." />;
  }

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {canAccessDashboard ? (
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
