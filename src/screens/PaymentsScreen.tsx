import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import PaymentCard from '../components/PaymentCard';
import EmptyState from '../components/EmptyState';
import useHaptics from '../hooks/useHaptics';
import Animated, { FadeInUp } from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';
import { getAll, update, COLLECTIONS } from '../services/dbServices';
import { useAuth } from '../context/AuthContext';

export function PaymentsScreen() {
    const navigation = useNavigation<any>();
    const { trigger } = useHaptics();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'Pendientes' | 'Historial'>('Pendientes');

    const [payments, setPayments] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const fetchPayments = useCallback(async () => {
        try {
            const data = await getAll(COLLECTIONS.PAYMENTS);
            // Optionally filter by user. For demo, we just show all records or fuzzy match
            // const myPayments = data.filter((p: any) => p.resident === user?.name);
            const myPayments = data as any[];
            setPayments(myPayments);
        } catch (error) {
            console.error('Error fetching payments:', error);
        }
    }, []);

    useEffect(() => {
        fetchPayments();
    }, [fetchPayments]);

    const onRefresh = async () => {
        trigger('light');
        setRefreshing(true);
        await fetchPayments();
        setRefreshing(false);
    };

    const pendingPayments = payments.filter(p => p.status === 'Pendiente' || p.status === 'Vencido');
    const verificationPayments = payments.filter(p => p.status === 'En Verificación');
    const paymentHistory = payments.filter(p => p.status === 'Pagado');

    const totalPending = pendingPayments.reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0);

    const handleUploadProof = async (payment: any) => {
        try {
            trigger('medium');

            const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (permissionResult.granted === false) {
                Alert.alert('Privacidad', 'Se requiere permiso para acceder a la galería.');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                quality: 0.8,
            });

            if (!result.canceled) {
                trigger('success');
                // In a production app, we would upload result.assets[0].uri to Firebase Storage.
                // For this implementation, we mark as 'En Verificación' and save the proof metadata.
                const proofUri = result.assets[0].uri;

                await update(COLLECTIONS.PAYMENTS, payment.id, {
                    status: 'En Verificación',
                    proofUrl: proofUri, // Local URI for preview, in real app it would be a hosted URL
                    paymentSubmittedAt: new Date().toISOString()
                });

                Alert.alert(
                    '¡Comprobante Enviado!',
                    'El pago se encuentra bajo revisión administrativa. Se te notificará una vez validado.',
                    [{ text: 'Entendido', onPress: fetchPayments }]
                );
            }
        } catch (error) {
            console.error('Error uploading proof:', error);
            Alert.alert('Error', 'No se pudo subir el comprobante. Intenta de nuevo.');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            {/* Header Area */}
            <View className="px-6 py-4 flex-row items-center bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    className="size-10 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800 mr-3"
                >
                    <Ionicons name="chevron-back" size={20} color="#137fec" />
                </TouchableOpacity>
                <View className="flex-1">
                    <Text className="text-slate-900 dark:text-white text-base font-black tracking-tight">Finanzas</Text>
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pagos y Recibos</Text>
                </View>
            </View>

            {/* Balance Summary */}
            <View className="px-6 pt-6 pb-2">
                <View className="bg-primary rounded-3xl p-6 shadow-xl shadow-primary/30">
                    <Text className="text-[10px] text-white/70 font-black uppercase tracking-widest">Total por pagar</Text>
                    <Text className="text-4xl text-white font-black tracking-tighter mt-1">
                        ${totalPending.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Text>
                    <View className="flex-row items-center mt-4 bg-white/10 self-start px-3 py-1.5 rounded-full">
                        <Ionicons name="calendar" size={14} color="#ffffff" />
                        <Text className="text-white text-xs font-bold ml-2">
                            {pendingPayments.length > 0
                                ? `Vence: ${pendingPayments[0].date || pendingPayments[0].dueDate}`
                                : 'Sin facturas pendientes'}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Tabs */}
            <View className="flex-row bg-white dark:bg-slate-900 mt-4 border-b border-slate-100 dark:border-slate-800 px-6">
                <TouchableOpacity
                    className={`flex-1 items-center justify-center py-4 border-b-2 ${activeTab === 'Pendientes' ? 'border-primary' : 'border-transparent'}`}
                    onPress={() => {
                        trigger('light');
                        setActiveTab('Pendientes');
                    }}
                >
                    <Text className={`font-black text-[11px] uppercase tracking-widest ${activeTab === 'Pendientes' ? 'text-primary' : 'text-slate-400'}`}>
                        Pendientes
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    className={`flex-1 items-center justify-center py-4 border-b-2 ${activeTab === 'Historial' ? 'border-primary' : 'border-transparent'}`}
                    onPress={() => {
                        trigger('light');
                        setActiveTab('Historial');
                    }}
                >
                    <Text className={`font-black text-[11px] uppercase tracking-widest ${activeTab === 'Historial' ? 'text-primary' : 'text-slate-400'}`}>
                        Historial
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Main Content */}
            <ScrollView
                className="flex-1 px-4 py-4 space-y-4"
                contentContainerStyle={{ paddingBottom: 100 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563eb" colors={['#2563eb']} />}
            >
                {activeTab === 'Pendientes' ? (
                    <Animated.View entering={FadeInUp.springify()}>
                        {pendingPayments.length > 0 ? (
                            <>
                                <Text className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-4 px-1">Próximos Vencimientos</Text>
                                {pendingPayments.map((payment, index) => (
                                    <PaymentCard
                                        key={payment.id}
                                        index={index}
                                        title={payment.title || 'Cobro de Administración'}
                                        dueDate={payment.date || payment.dueDate}
                                        amount={`$${parseFloat(payment.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                                        status={payment.status}
                                        icon={payment.icon || 'business'}
                                        onPayPress={() => handleUploadProof(payment)}
                                        payButtonText="Subir Foto"
                                        onReceiptPress={() => {
                                            trigger('light');
                                            Alert.alert('Recibo', `Detalles de cobro para ${payment.title || payment.transactionId}`);
                                        }}
                                    />
                                ))}

                                <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest mt-6 mb-4 px-1">Información Adicional</Text>
                                <View className="bg-soft-blue dark:bg-blue-900/10 rounded-2xl p-5 flex-row gap-4 border border-blue-100/50 dark:border-blue-900/10">
                                    <Ionicons name="information-circle" size={22} color="#137fec" />
                                    <Text className="text-sm text-slate-600 dark:text-blue-200 flex-1 leading-tight font-medium">
                                        Los pagos realizados después del día 10 de cada mes generarán un recargo del 5%.
                                    </Text>
                                </View>
                            </>
                        ) : (
                            <EmptyState
                                icon="checkmark-circle-outline"
                                title="¡Estás al día!"
                                description="No tienes facturas pendientes de pago en este momento."
                            />
                        )}
                    </Animated.View>
                ) : (
                    <Animated.View entering={FadeInUp.springify()}>
                        <Text className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-4 px-1">En Verificación</Text>
                        {verificationPayments.length > 0 ? (
                            verificationPayments.map((payment, index) => (
                                <PaymentCard
                                    key={payment.id}
                                    index={index}
                                    title={payment.title || 'Cobro de Administración'}
                                    dueDate={payment.date || payment.dueDate}
                                    amount={`$${parseFloat(payment.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                                    status={payment.status}
                                    icon="time-outline"
                                    onPayPress={() => { }}
                                    onReceiptPress={() => {
                                        trigger('light');
                                        Alert.alert('Verificación', 'Administración está validando tu comprobante.');
                                    }}
                                />
                            ))
                        ) : (
                            <Text className="text-slate-400 text-[11px] font-medium px-4 mb-8 italic">No hay comprobantes pendientes de validar.</Text>
                        )}

                        <Text className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-4 px-1">Pagos Recientes</Text>
                        {paymentHistory.length > 0 ? (
                            paymentHistory.map((payment, index) => (
                                <PaymentCard
                                    key={payment.id}
                                    index={index}
                                    title={payment.title || 'Cobro de Administración'}
                                    dueDate={payment.date || payment.dueDate}
                                    amount={`$${parseFloat(payment.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                                    status={payment.status}
                                    icon={payment.icon || 'business'}
                                    onPayPress={() => { }} // No pay in history
                                    onReceiptPress={() => {
                                        trigger('light');
                                        Alert.alert('Recibo Digital', `Descargando comprobante de ${payment.title || payment.transactionId}...`);
                                    }}
                                />
                            ))
                        ) : (
                            <EmptyState
                                icon="time-outline"
                                title="Historial vacío"
                                description="Tus recibos y pagos anteriores aparecerán en esta sección."
                            />
                        )}
                    </Animated.View>
                )}
            </ScrollView>

        </SafeAreaView>
    );
}
