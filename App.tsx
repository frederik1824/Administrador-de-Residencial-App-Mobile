import "./global.css";
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';

// Run this as early as possible to prevent layout animation crashes from strict mode
configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

import { LoginScreen } from './src/screens/LoginScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { PaymentsScreen } from './src/screens/PaymentsScreen';
import { NotificationsScreen } from './src/screens/NotificationsScreen';
import { MaintenanceScreen } from './src/screens/MaintenanceScreen';
import { MessagesScreen } from './src/screens/MessagesScreen';
import { GuestsScreen } from './src/screens/GuestsScreen';
import { NotificationSettingsScreen } from './src/screens/NotificationSettingsScreen';
import { AmenitiesScreen } from './src/screens/AmenitiesScreen';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TabNavigator } from './src/navigation/TabNavigator';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { user } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user == null ? (
        // No token found, user isn't signed in
        <Stack.Screen
          name="Login"
          component={LoginScreen}
        />
      ) : (
        // User is signed in
        <Stack.Group>
          <Stack.Screen name="HomeTabs" component={TabNavigator} />
          <Stack.Screen name="Maintenance" component={MaintenanceScreen} />
          <Stack.Screen name="Messages" component={MessagesScreen} />
          <Stack.Screen name="Guests" component={GuestsScreen} />
          <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
          <Stack.Screen name="Amenities" component={AmenitiesScreen} />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
