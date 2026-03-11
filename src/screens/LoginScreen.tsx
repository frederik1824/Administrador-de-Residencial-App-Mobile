import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as LocalAuthentication from 'expo-local-authentication';
import { useAuth } from '../context/AuthContext';
import { CustomInput } from '../components/CustomInput';
import { CustomButton } from '../components/CustomButton';
import { KeyboardAvoidingWrapper } from '../components/KeyboardAvoidingWrapper';
import useHaptics from '../hooks/useHaptics';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

export function LoginScreen() {
    const navigation = useNavigation<any>();
    const { login, loginBiometric, isLoading, isBiometricEnabled } = useAuth();
    const { trigger } = useHaptics();
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [showPassword, setShowPassword] = React.useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Por favor ingresa tu correo y contraseña');
            return;
        }
        try {
            await login(email, password);
        } catch (error: any) {
            Alert.alert('Error de inicio de sesión', error.message || 'Credenciales inválidas');
        }
    };

    const [biometricType, setBiometricType] = React.useState<number | null>(null);

    React.useEffect(() => {
        (async () => {
            const hasHardware = await LocalAuthentication.hasHardwareAsync();
            if (hasHardware) {
                const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
                if (types && types.length > 0) {
                    setBiometricType(types[0]);
                }

                // Auto prompt if enabled
                if (isBiometricEnabled) {
                    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
                    if (isEnrolled) {
                        setTimeout(() => handleBiometricAuth(), 500);
                    }
                }
            }
        })();
    }, []);

    const handleBiometricAuth = async () => {
        try {
            trigger('medium');
            const hasHardware = await LocalAuthentication.hasHardwareAsync();
            if (!hasHardware) return;

            const isEnrolled = await LocalAuthentication.isEnrolledAsync();
            if (!isEnrolled) return;

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Autenticación biométrica para Stitch',
                cancelLabel: 'Cancelar',
                disableDeviceFallback: false,
            });

            if (result.success) {
                trigger('success');
                await loginBiometric();
            } else {
                trigger('error');
            }
        } catch (error: any) {
            console.log('Biometric auth error: ', error);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />
            <KeyboardAvoidingWrapper>
                <View className="flex-1 px-6 pt-10 pb-8">

                    {/* Header / Top Bar */}
                    <View className="flex-row items-center justify-between pb-4">
                        <TouchableOpacity className="size-10 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800">
                            <Ionicons name="chevron-back" size={20} color="#137fec" />
                        </TouchableOpacity>
                        <Text className="text-slate-900 dark:text-white text-lg font-black tracking-tight flex-1 text-center pr-10">
                            Portal Residente
                        </Text>
                    </View>

                    {/* Branding/Icon Section */}
                    <Animated.View entering={FadeInDown.duration(800)} className="mb-10 items-start mt-8">
                        <View className="bg-primary/10 p-5 rounded-[24px] mb-8 shadow-inner">
                            <Ionicons name="apps" size={32} color="#137fec" />
                        </View>
                        <Text className="text-slate-900 dark:text-white tracking-tighter text-4xl font-black leading-tight text-left">
                            ¡Bienvenido!
                        </Text>
                        <Text className="text-slate-400 dark:text-slate-500 text-base font-bold leading-relaxed mt-2 uppercase tracking-widest">
                            Ingresa para gestionar tu comunidad
                        </Text>
                    </Animated.View>

                    {/* Login Form */}
                    <View className="space-y-5 flex-col gap-2">
                        <CustomInput
                            label="Correo electrónico"
                            placeholder="nombre@ejemplo.com"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoComplete="email"
                            icon="mail-outline"
                            value={email}
                            onChangeText={setEmail}
                            editable={!isLoading}
                        />

                        <CustomInput
                            label="Contraseña"
                            placeholder="••••••••"
                            isPassword={true}
                            icon="lock-closed-outline"
                            value={password}
                            onChangeText={setPassword}
                            editable={!isLoading}
                        />
                    </View>

                    {/* Forgot Password */}
                    <View className="items-end px-1 mt-1">
                        <TouchableOpacity>
                            <Text className="text-primary text-sm font-semibold">
                                ¿Olvidaste tu contraseña?
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Action Buttons */}
                <View className="mt-6 space-y-4 gap-4 px-6 pb-4">
                    <CustomButton
                        title="Ingresar"
                        onPress={handleLogin}
                        isLoading={isLoading}
                        icon={<Ionicons name="log-in-outline" size={20} color="#ffffff" />}
                    />

                    <View className="flex-row items-center gap-4 my-2">
                        <View className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></View>
                        <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider">O accede con</Text>
                        <View className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></View>
                    </View>

                    <View className="flex-row justify-between gap-4">
                        <TouchableOpacity
                            activeOpacity={0.7}
                            className={`flex-1 flex-row items-center justify-center gap-2 bg-white dark:bg-slate-900 border ${isBiometricEnabled ? 'border-primary/20' : 'border-slate-100 dark:border-slate-800'} py-4 rounded-2xl shadow-sm`}
                            onPress={handleBiometricAuth}
                            disabled={isLoading}
                        >
                            <Ionicons
                                name={biometricType === 2 ? "happy-outline" : "finger-print-outline"}
                                size={20}
                                color={isBiometricEnabled ? "#137fec" : "#94a3b8"}
                            />
                            <Text
                                className={`font-black text-xs uppercase tracking-widest ${isBiometricEnabled ? 'text-primary' : 'text-slate-400 dark:text-slate-500'}`}
                            >
                                {biometricType === 2 ? 'Face ID' : 'Biometría'}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            className="flex-1 flex-row items-center justify-center gap-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 py-4 rounded-2xl shadow-sm"
                        >
                            <Ionicons name="key-outline" size={20} color="#94a3b8" />
                            <Text className="text-slate-400 dark:text-slate-500 font-black text-xs uppercase tracking-widest">Token</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Footer / Registration Link */}
                <View className="mt-4 p-4 items-center mb-8 px-6">
                    <Text className="text-slate-500 dark:text-slate-400 text-sm">
                        ¿No tienes una cuenta?
                        <Text className="text-primary font-bold ml-1"> Solicitar acceso</Text>
                    </Text>
                </View>
            </KeyboardAvoidingWrapper>

            {/* Abstract Decorative Element (Bottom) */}
            <View className="absolute bottom-0 left-0 w-full h-1 bg-primary opacity-20" />
        </SafeAreaView>
    );
}
