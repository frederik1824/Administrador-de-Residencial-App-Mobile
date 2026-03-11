import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '../context/AuthContext';
import { StatementCard } from '../components/StatementCard';
import { useAppStore } from '../store/useAppStore';
import Skeleton from '../components/Skeleton';
import useHaptics from '../hooks/useHaptics';
import { generateMobileStatementPDF } from '../utils/pdfGenerator';
import { getAll, COLLECTIONS } from '../services/dbServices';

export function DashboardScreen() {
    const navigation = useNavigation<any>();
    const { user } = useAuth();
    const { statements, fetchData, isLoading } = useAppStore();
    const { trigger } = useHaptics();

    const [refreshing, setRefreshing] = useState(false);
    const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

    const onRefresh = React.useCallback(async () => {
        trigger('light');
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    }, [fetchData, trigger]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleDownloadStatement = async () => {
        try {
            trigger('medium');
            setIsDownloadingPdf(true);
            const [paymentsData, settingsData] = await Promise.all([
                getAll(COLLECTIONS.PAYMENTS),
                getAll(COLLECTIONS.RESIDENTIAL_SETTINGS)
            ]);

            const residentPayments = (paymentsData as any[])
                .filter(p => p.residentId === user?.id || p.resident === user?.name || true)
                .sort((a, b) => new Date(b.date || b.dueDate || 0).getTime() - new Date(a.date || a.dueDate || 0).getTime());

            const settings = (settingsData.find((d: any) => d.id === 'global') || settingsData[0] || {}) as any;

            await generateMobileStatementPDF({
                residentName: user?.name || 'Residente',
                unit: user?.apartment || 'N/A',
                date: new Date().toLocaleDateString('es-ES'),
                payments: residentPayments,
                residentialName: settings.name || 'Administración',
                residentialAddress: settings.address,
                residentialPhone: settings.phone,
                residentialEmail: settings.email
            });

            trigger('success');
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'No se pudo generar el documento.');
        } finally {
            setIsDownloadingPdf(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-background-dark" edges={['top']}>
            <StatusBar style="auto" />

            {/* Header Area */}
            <View className="px-6 pt-4 pb-4 flex-row justify-between items-center">
                <View className="flex-1">
                    <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[2px] mb-0.5">
                        {user?.role === 'admin' ? 'Panel de Control' : 'Bienvenido'}
                    </Text>
                    <Text className="text-slate-900 dark:text-white text-3xl font-black tracking-tighter">
                        {user?.name?.split(' ')[0] || 'Usuario'}
                    </Text>
                </View>
                <View className="flex-row items-center gap-3">
                    <TouchableOpacity
                        activeOpacity={0.7}
                        className="size-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 border border-white/20"
                        onPress={() => {
                            trigger('light');
                            navigation.navigate('Notifications');
                        }}
                    >
                        <Ionicons name="notifications-outline" size={24} color="#0f172a" className="dark:text-slate-200" />
                        <View className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-100 dark:border-slate-800" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => {
                            trigger('light');
                            navigation.navigate('Profile');
                        }}
                    >
                        <View className="size-11 rounded-2xl border-2 border-white dark:border-slate-800 shadow-sm overflow-hidden">
                            <Image
                                source={{ uri: user?.avatar || 'https://lh3.googleusercontent.com/aida-public/AB6AXuCwujXbKXjNSHC_t4ehhv4rKnRpn5FoQuoWQQ07iN_zahSKrD-pFuka2N3uzsN7qgOS70J7RVxzcLrXsCrZauPeLYqQtLmk8qMAa6EXg_wLDh2Xqf0AlCFmZb7ea05YHrxOpO39lb5X4YIYGy_ToawH4A1Q2nBIzfrVLLkjy1XFc8hGcTKLmfgv7f6FU1LvCDH3a11laRjApgBxBDyDNkVfJRjIZaVsc-8CIBhSMrQ1GL_3IqnkLYg2YgrEX_e2ZAzfV-pPbaOTcgY' }}
                                className="size-full"
                                style={{ resizeMode: 'cover' }}
                            />
                        </View>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563eb" colors={['#2563eb']} />
                }
            >
                {/* Urgent Payment Card */}
                <View className="px-6 mt-4">
                    {isLoading ? (
                        <Skeleton height={180} width="100%" variant="rounded" />
                    ) : statements.length > 0 ? (
                        statements.map((stmt, index) => (
                            <Animated.View
                                key={stmt.id}
                                entering={FadeInDown.delay(index * 100).springify()}
                            >
                                <StatementCard
                                    totalAmount={stmt.totalAmount}
                                    dueDateInfo={stmt.dueDateInfo}
                                    tagLabel={stmt.tagLabel}
                                    description={stmt.description}
                                    pendingSubtitle={stmt.pendingSubtitle}
                                    onPayPress={() => {
                                        trigger('medium');
                                        navigation.navigate('Payments');
                                    }}
                                    onDownloadPress={handleDownloadStatement}
                                    isDownloading={isDownloadingPdf}
                                />
                            </Animated.View>
                        ))
                    ) : (
                        <View className="bg-emerald-50/30 dark:bg-emerald-900/10 rounded-[32px] p-8 border border-emerald-100/50 dark:border-emerald-800/20 items-center">
                            <View className="bg-white dark:bg-slate-800 size-16 items-center justify-center rounded-3xl mb-4 shadow-sm">
                                <Ionicons name="shield-checkmark" size={32} color="#10b981" />
                            </View>
                            <Text className="text-slate-900 dark:text-white text-lg font-black tracking-tight">Todo al día</Text>
                            <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">No tienes cargos pendientes</Text>
                        </View>
                    )}
                </View>

                {/* Quick Actions Grid */}
                <View className="mt-6 px-6">
                    <Text className="text-slate-900 dark:text-white text-xl font-black tracking-tight mb-4">Servicios</Text>
                    <View className="flex-row flex-wrap justify-between">
                        {/* Action 1 */}
                        <TouchableOpacity
                            activeOpacity={0.7}
                            className="w-[48%] mb-4 rounded-3xl bg-blue-50/50 dark:bg-blue-900/10 p-4 border border-blue-100/50 dark:border-blue-800/20 active:scale-95 transition-all"
                            onPress={() => {
                                trigger('light');
                                navigation.navigate('Payments');
                            }}
                        >
                            <View className="bg-white dark:bg-slate-800 size-11 items-center justify-center rounded-2xl mb-4 shadow-sm">
                                <Ionicons name="receipt" size={22} color="#137fec" />
                            </View>
                            <Text className="text-slate-900 dark:text-white text-sm font-black tracking-tight leading-tight">Estado de Cuenta</Text>
                            <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-bold mt-1">Ver tus pagos</Text>
                        </TouchableOpacity>

                        {/* Action 2 */}
                        <TouchableOpacity
                            activeOpacity={0.7}
                            className="w-[48%] mb-4 rounded-3xl bg-emerald-50/50 dark:bg-emerald-900/10 p-4 border border-emerald-100/50 dark:border-emerald-800/20 active:scale-95 transition-all"
                            onPress={() => {
                                trigger('light');
                                navigation.navigate('Guests');
                            }}
                        >
                            <View className="bg-white dark:bg-slate-800 size-11 items-center justify-center rounded-2xl mb-4 shadow-sm">
                                <Ionicons name="people" size={22} color="#10b981" />
                            </View>
                            <Text className="text-slate-900 dark:text-white text-sm font-black tracking-tight leading-tight">Invitados</Text>
                            <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-bold mt-1">Accesos y QR</Text>
                        </TouchableOpacity>

                        {/* Action 3 */}
                        <TouchableOpacity
                            activeOpacity={0.7}
                            className="w-[48%] mb-4 rounded-3xl bg-amber-50/50 dark:bg-amber-900/10 p-4 border border-amber-100/50 dark:border-amber-800/20 active:scale-95 transition-all"
                            onPress={() => {
                                trigger('light');
                                navigation.navigate('Amenities');
                            }}
                        >
                            <View className="bg-white dark:bg-slate-800 size-11 items-center justify-center rounded-2xl mb-4 shadow-sm">
                                <Ionicons name="calendar" size={22} color="#f59e0b" />
                            </View>
                            <Text className="text-slate-900 dark:text-white text-sm font-black tracking-tight leading-tight">Reservas</Text>
                            <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-bold mt-1">Amenidades</Text>
                        </TouchableOpacity>

                        {/* Action 4 */}
                        <TouchableOpacity
                            activeOpacity={0.7}
                            className="w-[48%] mb-4 rounded-3xl bg-indigo-50/50 dark:bg-indigo-900/10 p-4 border border-indigo-100/50 dark:border-indigo-800/20 active:scale-95 transition-all"
                            onPress={() => {
                                trigger('light');
                                navigation.navigate('Messages');
                            }}
                        >
                            <View className="bg-white dark:bg-slate-800 size-11 items-center justify-center rounded-2xl mb-4 shadow-sm">
                                <Ionicons name="chatbubble-ellipses" size={22} color="#6366f1" />
                            </View>
                            <Text className="text-slate-900 dark:text-white text-sm font-black tracking-tight leading-tight">Soporte</Text>
                            <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-bold mt-1">Chat y PQRS</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Spacer */}
                <View className="h-10" />
            </ScrollView>
        </SafeAreaView>
    );
}
