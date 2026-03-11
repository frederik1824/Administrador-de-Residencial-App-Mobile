import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { getAll, update, COLLECTIONS } from '../services/dbServices';

type User = {
    id: string;
    name: string;
    email: string;
    phone: string;
    apartment: string;
    avatar: string;
    role: 'admin' | 'resident';
};

type AuthContextType = {
    user: User | null;
    login: (email: string, pass: string) => Promise<void>;
    loginBiometric: () => Promise<void>;
    logout: () => void;
    updateUser: (newData: Partial<User>) => void;
    isLoading: boolean;
    isBiometricEnabled: boolean;
    toggleBiometric: (val: boolean) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);

    // Initial load from secure store
    useEffect(() => {
        const loadUserFromStorage = async () => {
            try {
                const storedUser = await SecureStore.getItemAsync('user_session');
                const biometricEnabled = await SecureStore.getItemAsync('biometric_enabled');

                if (storedUser) {
                    setUser(JSON.parse(storedUser));
                }
                setIsBiometricEnabled(biometricEnabled === 'true');
            } catch (error) {
                console.error('Failed to load user session', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadUserFromStorage();
    }, []);

    const login = async (email: string, pass: string) => {
        setIsLoading(true);

        try {
            // Check Firebase for users
            const users = await getAll(COLLECTIONS.USERS);
            const foundUser: any = users.find((u: any) => u.email?.toLowerCase() === email.toLowerCase());

            if (foundUser) {
                const loggedInUser: User = {
                    id: foundUser.id,
                    name: foundUser.name || 'Residente',
                    email: foundUser.email,
                    phone: foundUser.phone || '',
                    apartment: foundUser.unit || 'Apto Configurado',
                    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDMSZp2M7sO-cwRq3xPW-BIn6TqyeuhOsVllp1b_EsemALkB-mrmnQ-hO9oRiROqqpqeBVF9zn-gSQC_D1_UDxj_Jl8BKt7AMjeTs9qjWcJf9DQExexJKgcmi0kh2iVWYNopMLFM-qaY4-fA4RhQT3BYIn0aANsMt_Cn8bjcJeePGiVTutG_yvHN6HXQ-Hms1Do3JG338cdhWTdORAPuq1LEhpDekGKb2E611A6Yqn6XGXHbzb_PO6BmXUyX2V0iYtZOkBzDGdBAoU',
                    role: 'resident',
                };
                setUser(loggedInUser);
                await SecureStore.setItemAsync('user_session', JSON.stringify(loggedInUser));
                setIsLoading(false);
                return;
            }

            // Mock valid users (Fallback if no DB match found)
            if (email.toLowerCase() === 'test@stitch.com' && pass === 'password') {
                const loggedInUser: User = {
                    id: '1',
                    name: 'Carlos Ruiz',
                    email: 'test@stitch.com',
                    phone: '+52 55 1234 5678',
                    apartment: 'Apto 402',
                    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDMSZp2M7sO-cwRq3xPW-BIn6TqyeuhOsVllp1b_EsemALkB-mrmnQ-hO9oRiROqqpqeBVF9zn-gSQC_D1_UDxj_Jl8BKt7AMjeTs9qjWcJf9DQExexJKgcmi0kh2iVWYNopMLFM-qaY4-fA4RhQT3BYIn0aANsMt_Cn8bjcJeePGiVTutG_yvHN6HXQ-Hms1Do3JG338cdhWTdORAPuq1LEhpDekGKb2E611A6Yqn6XGXHbzb_PO6BmXUyX2V0iYtZOkBzDGdBAoU',
                    role: 'resident',
                };
                setUser(loggedInUser);
                await SecureStore.setItemAsync('user_session', JSON.stringify(loggedInUser));
            } else if (email.toLowerCase() === 'admin@stitch.com' && pass === 'password') {
                const loggedInAdmin: User = {
                    id: '2',
                    name: 'Admin Global',
                    email: 'admin@stitch.com',
                    phone: '+52 55 9999 1111',
                    apartment: 'Administración',
                    avatar: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
                    role: 'admin',
                };
                setUser(loggedInAdmin);
                await SecureStore.setItemAsync('user_session', JSON.stringify(loggedInAdmin));
            } else {
                throw new Error('Credenciales inválidas. Usuario no registrado en la base de datos.');
            }
        } catch (error: any) {
            console.error(error);
            setIsLoading(false);
            throw new Error(error.message || 'Error al iniciar sesión');
        }

        setIsLoading(false);
    };

    const loginBiometric = async () => {
        setIsLoading(true);
        // Simulate brief delay
        await new Promise(resolve => setTimeout(resolve, 800));

        // Log in the test user directly
        const biometricUser: User = {
            id: '1',
            name: 'Carlos Ruiz',
            email: 'test@stitch.com',
            phone: '+52 55 1234 5678',
            apartment: 'Apto 402',
            avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDMSZp2M7sO-cwRq3xPW-BIn6TqyeuhOsVllp1b_EsemALkB-mrmnQ-hO9oRiROqqpqeBVF9zn-gSQC_D1_UDxj_Jl8BKt7AMjeTs9qjWcJf9DQExexJKgcmi0kh2iVWYNopMLFM-qaY4-fA4RhQT3BYIn0aANsMt_Cn8bjcJeePGiVTutG_yvHN6HXQ-Hms1Do3JG338cdhWTdORAPuq1LEhpDekGKb2E611A6Yqn6XGXHbzb_PO6BmXUyX2V0iYtZOkBzDGdBAoU',
            role: 'resident',
        };
        setUser(biometricUser);
        await SecureStore.setItemAsync('user_session', JSON.stringify(biometricUser));
        setIsLoading(false);
    };

    const logout = async () => {
        setUser(null);
        await SecureStore.deleteItemAsync('user_session');
    };

    const updateUser = async (newData: Partial<User>) => {
        if (user) {
            const updated = { ...user, ...newData };
            setUser(updated);
            await SecureStore.setItemAsync('user_session', JSON.stringify(updated));

            // Optional: Save changes to Firebase if it's not a mocked static user
            try {
                if (user.id !== '1' && user.id !== '2') {
                    await update(COLLECTIONS.USERS, user.id, {
                        name: updated.name,
                        email: updated.email,
                        phone: updated.phone,
                        unit: updated.apartment
                    });
                }
            } catch (err) {
                console.error('Failed to sync profile update to Firebase:', err);
            }
        }
    };

    const toggleBiometric = async (enabled: boolean) => {
        setIsBiometricEnabled(enabled);
        await SecureStore.setItemAsync('biometric_enabled', enabled ? 'true' : 'false');
    };

    return (
        <AuthContext.Provider value={{
            user,
            login,
            loginBiometric,
            logout,
            updateUser,
            isLoading,
            isBiometricEnabled,
            toggleBiometric
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
