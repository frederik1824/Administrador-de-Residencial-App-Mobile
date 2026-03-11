import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';

export function NotificationSettingsScreen() {
    const navigation = useNavigation<any>();

    // Mock states for Toggles
    const [pushEnabled, setPushEnabled] = useState(true);
    const [emailEnabled, setEmailEnabled] = useState(true);
    const [smsEnabled, setSmsEnabled] = useState(false);

    const [paymentsEnabled, setPaymentsEnabled] = useState(true);
    const [announcementsEnabled, setAnnouncementsEnabled] = useState(true);
    const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
    const [guestsEnabled, setGuestsEnabled] = useState(true);

    const renderToggle = (label: string, description: string, value: boolean, onValueChange: (val: boolean) => void, icon: string, color: string) => (
        <View className="flex-row items-center justify-between bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-50 dark:border-slate-800 mb-4 shadow-sm shadow-black/5">
            <View className="flex-row items-center gap-5 flex-1">
                <View className="items-center justify-center rounded-2xl h-11 w-11 relative overflow-hidden">
                    <View className="absolute inset-0 opacity-10" style={{ backgroundColor: color }} />
                    <Ionicons name={icon as any} size={22} color={color} />
                </View>
                <View className="flex-1 pr-2">
                    <Text className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight">{label}</Text>
                    <Text className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-bold leading-tight">{description}</Text>
                </View>
            </View>
            <Switch
                trackColor={{ false: '#cbd5e1', true: '#137fec' }}
                thumbColor={value ? '#ffffff' : '#f8fafc'}
                ios_backgroundColor="#cbd5e1"
                onValueChange={onValueChange}
                value={value}
            />
        </View>
    );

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
                    <Text className="text-slate-900 dark:text-white text-base font-black tracking-tight">Preferencias</Text>
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ajustes de Notificación</Text>
                </View>
            </View>

            <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>

                <View className="mb-6">
                    <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest px-2 pb-4">
                        Canales de Entrega
                    </Text>

                    {renderToggle(
                        'Notificaciones Push',
                        'Alertas instantáneas en tu dispositivo',
                        pushEnabled,
                        setPushEnabled,
                        'notifications-outline',
                        '#10b981' // Emerald
                    )}
                    {renderToggle(
                        'Correo Electrónico',
                        'Resúmenes y avisos oficiales',
                        emailEnabled,
                        setEmailEnabled,
                        'mail-outline',
                        '#3b82f6' // Blue
                    )}
                    {renderToggle(
                        'Mensajes SMS',
                        'Alertas críticas de seguridad',
                        smsEnabled,
                        setSmsEnabled,
                        'chatbubble-outline',
                        '#8b5cf6' // Violet
                    )}
                </View>

                <View className="mb-24">
                    <Text className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider px-2 pb-3">
                        Tipos de Aviso
                    </Text>

                    {renderToggle(
                        'Pagos y Cobros',
                        'Vencimientos, recibos y confirmaciones',
                        paymentsEnabled,
                        setPaymentsEnabled,
                        'cash-outline',
                        '#f59e0b' // Amber
                    )}
                    {renderToggle(
                        'Anuncios Globales',
                        'Noticias de administración y asambleas',
                        announcementsEnabled,
                        setAnnouncementsEnabled,
                        'megaphone-outline',
                        '#0ea5e9' // Sky
                    )}
                    {renderToggle(
                        'Mantenimiento',
                        'Avisos de cortes de servicio y obras',
                        maintenanceEnabled,
                        setMaintenanceEnabled,
                        'build-outline',
                        '#f43f5e' // Rose
                    )}
                    {renderToggle(
                        'Control de Acceso',
                        'Llegada de invitados y paquetería',
                        guestsEnabled,
                        setGuestsEnabled,
                        'id-card-outline',
                        '#6366f1' // Indigo
                    )}
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}
