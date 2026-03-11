import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DashboardScreen } from '../screens/DashboardScreen';
import { PaymentsScreen } from '../screens/PaymentsScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

export function TabNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ focused, color }) => {
                    let iconName: keyof typeof Ionicons.glyphMap = 'help-circle-outline';

                    if (route.name === 'Dashboard') {
                        iconName = focused ? 'sparkles' : 'sparkles-outline';
                    } else if (route.name === 'Notifications') {
                        iconName = focused ? 'notifications' : 'notifications-outline';
                    } else if (route.name === 'Payments') {
                        iconName = focused ? 'wallet' : 'wallet-outline';
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Ionicons name={iconName} size={22} color={color} />;
                },
                tabBarActiveTintColor: '#137fec',
                tabBarInactiveTintColor: '#94a3b8',
                tabBarStyle: {
                    borderTopWidth: 0.5,
                    borderTopColor: 'rgba(0,0,0,0.08)',
                    height: Platform.OS === 'ios' ? 88 : 74,
                    paddingTop: 10,
                    paddingBottom: Platform.OS === 'ios' ? 30 : 14,
                    backgroundColor: '#ffffff',
                    elevation: 10,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: -2 },
                    shadowOpacity: 0.05,
                    shadowRadius: 10,
                },
                tabBarLabelStyle: {
                    fontSize: 9,
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                }
            })}
        >
            <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Inicio' }} />
            <Tab.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Anuncios' }} />
            <Tab.Screen name="Payments" component={PaymentsScreen} options={{ title: 'Pagos' }} />
            <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Perfil' }} />
        </Tab.Navigator>
    );
}
