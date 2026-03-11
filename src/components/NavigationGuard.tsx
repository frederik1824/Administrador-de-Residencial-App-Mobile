import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { NavigationContext } from '@react-navigation/native';

/**
 * A safety wrapper to ensure navigation context is available before rendering children.
 * This checks for the NavigationContext provider directly to avoid Hook rule violations.
 */
export function NavigationGuard({ children }: { children: React.ReactNode }) {
    return (
        <NavigationContext.Consumer>
            {(value) => {
                if (value === undefined) {
                    console.warn("NavigationGuard: Navigation context NOT FOUND in this part of the tree.");
                    return (
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', bg: 'white', padding: 20 }}>
                            <ActivityIndicator size="large" color="#137fec" />
                            <Text style={{ marginTop: 20, color: '#64748b', textAlign: 'center' }}>
                                Iniciando navegación...
                            </Text>
                        </View>
                    );
                }
                return <>{children}</>;
            }}
        </NavigationContext.Consumer>
    );
}
