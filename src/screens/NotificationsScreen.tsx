import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import useHaptics from '../hooks/useHaptics';
import { useAppStore } from '../store/useAppStore';

export function NotificationsScreen() {
    const navigation = useNavigation<any>();
    const { trigger } = useHaptics();
    const [activeTab, setActiveTab] = useState<'Mantenimiento' | 'Pagos' | 'Generales'>('Generales');
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<any>(null);

    const { announcements, isLoading, fetchData, readAnnouncements, markAnnouncementAsRead } = useAppStore();
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = React.useCallback(async () => {
        trigger('light');
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    }, [fetchData, trigger]);

    useEffect(() => {
        // Fetch fresh data when opening notifications
        fetchData();
    }, [fetchData]);

    const handlePressAnnouncement = (ann: any) => {
        trigger('light');
        markAnnouncementAsRead(ann.id);
        setSelectedAnnouncement(ann);
    };

    const renderAnnouncementCard = (ann: any, index: number) => {
        const isUnread = !readAnnouncements.includes(ann.id);
        const typeStr = ann.type || 'Informativo';
        const isEvent = typeStr === 'Evento';
        const isMaint = typeStr === 'Mantenimiento';
        const isCompleted = ann.status === 'Completado';
        const isPending = ann.status === 'Pendiente';

        let iconColor = '#2563eb';
        let bgClass = 'bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30';

        if (isEvent) {
            iconColor = '#9333ea';
            bgClass = 'bg-purple-50 dark:bg-purple-900/10 border-purple-100 dark:border-purple-900/30';
        } else if (isMaint) {
            iconColor = '#ea580c';
            bgClass = 'bg-orange-50 dark:bg-orange-900/10 border-orange-100 dark:border-orange-900/30';
        } else if (isCompleted) {
            iconColor = '#059669';
            bgClass = 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/30';
        }

        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => handlePressAnnouncement(ann)}
                key={ann.id || index}
                className={`flex-row items-start gap-4 px-6 py-6 border-b border-slate-50 dark:border-slate-800 ${isUnread ? 'bg-white dark:bg-slate-900/40' : 'bg-background-light dark:bg-background-dark'}`}
            >
                <View className={`items-center justify-center rounded-2xl h-12 w-12 border ${bgClass}`}>
                    <Ionicons name={(ann.icon || 'information-circle-outline') as any} size={22} color={iconColor} />
                </View>
                <View className="flex-1">
                    <View className="flex-row justify-between items-start mb-1.5">
                        <View className="flex-1 pr-2">
                            <Text className="text-base font-black leading-tight text-slate-900 dark:text-slate-100">{ann.title}</Text>
                        </View>
                        {isUnread && <View className="h-2 w-2 rounded-full bg-primary mt-1.5 shadow-sm shadow-primary/40"></View>}
                    </View>
                    <Text className="text-slate-500 dark:text-slate-400 text-sm mb-3 leading-relaxed font-medium" numberOfLines={3}>
                        {ann.content || ann.description}
                    </Text>
                    <View className="flex-row items-center flex-wrap gap-x-2 gap-y-2">
                        <Text className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                            {ann.date?.replace(/de /g, '') || 'Reciente'}
                        </Text>

                        {isCompleted ? (
                            <View className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100/50 dark:border-emerald-900/30">
                                <Text className="text-[9px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest">Completado</Text>
                            </View>
                        ) : isPending ? (
                            <View className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/30 border border-amber-100/50 dark:border-amber-900/30">
                                <Text className="text-[9px] text-amber-600 dark:text-amber-400 font-black uppercase tracking-widest">Pendiente</Text>
                            </View>
                        ) : null}

                        {typeStr && (
                            <View className={`px-2.5 py-1 rounded-full border border-slate-200/50 dark:border-slate-700/50 ${isEvent ? 'bg-purple-50 dark:bg-purple-900/20' :
                                isMaint ? 'bg-orange-50 dark:bg-orange-900/20' :
                                    'bg-slate-50 dark:bg-slate-800'
                                }`}>
                                <Text className={`text-[9px] font-black uppercase tracking-widest ${isEvent ? 'text-purple-600 dark:text-purple-400' :
                                    isMaint ? 'text-orange-600 dark:text-orange-400' :
                                        'text-slate-500 dark:text-slate-400'
                                    }`}>{typeStr}</Text>
                            </View>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };


    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            {/* Header Area */}
            <View className="px-6 py-4 flex-row items-center bg-white/80 dark:bg-slate-900/80 border-b border-slate-100 dark:border-slate-800">
                <TouchableOpacity
                    onPress={() => {
                        trigger('light');
                        navigation.goBack();
                    }}
                    className="size-10 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800 mr-4 shadow-sm"
                >
                    <Ionicons name="chevron-back" size={22} color="#137fec" />
                </TouchableOpacity>
                <View className="flex-1">
                    <Text className="text-slate-900 dark:text-white text-xl font-black tracking-tight leading-none">Centro de Avisos</Text>
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Mantente Informado</Text>
                </View>
                <TouchableOpacity
                    onPress={() => {
                        trigger('light');
                        navigation.navigate('NotificationSettings');
                    }}
                    className="size-10 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800 shadow-sm"
                >
                    <Ionicons name="settings-outline" size={20} color="#64748b" />
                </TouchableOpacity>
            </View>

            {/* Tabs Component */}
            <View className="bg-white dark:bg-slate-900 px-6 py-4">
                <View className="flex-row bg-slate-50 dark:bg-slate-800/50 p-1.5 rounded-[24px]">
                    <TouchableOpacity
                        className={`flex-1 items-center py-2.5 rounded-[20px] ${activeTab === 'Mantenimiento' ? 'bg-white dark:bg-slate-800 shadow-sm' : ''}`}
                        onPress={() => {
                            trigger('selection');
                            setActiveTab('Mantenimiento');
                        }}
                    >
                        <Text className={`text-[10px] font-black uppercase tracking-widest ${activeTab === 'Mantenimiento' ? 'text-primary' : 'text-slate-400'}`}>
                            Mantenimiento
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        className={`flex-1 items-center py-2.5 rounded-[20px] ${activeTab === 'Pagos' ? 'bg-white dark:bg-slate-800 shadow-sm' : ''}`}
                        onPress={() => {
                            trigger('selection');
                            setActiveTab('Pagos');
                        }}
                    >
                        <Text className={`text-[10px] font-black uppercase tracking-widest ${activeTab === 'Pagos' ? 'text-primary' : 'text-slate-400'}`}>
                            Pagos
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        className={`flex-1 items-center py-2.5 rounded-[20px] ${activeTab === 'Generales' ? 'bg-white dark:bg-slate-800 shadow-sm' : ''}`}
                        onPress={() => {
                            trigger('selection');
                            setActiveTab('Generales');
                        }}
                    >
                        <Text className={`text-[10px] font-black uppercase tracking-widest ${activeTab === 'Generales' ? 'text-primary' : 'text-slate-400'}`}>
                            Generales
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Notification List */}
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ paddingBottom: 100 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563eb" colors={['#2563eb']} />
                }
            >
                {activeTab === 'Mantenimiento' && (
                    <View className="mt-2">
                        {announcements.filter(a => a.type === 'Mantenimiento').length === 0 ? (
                            <View className="p-6 items-center flex-1 justify-center">
                                <Text className="text-slate-500 dark:text-slate-400 text-center">No hay mantenimientos programados o recientes.</Text>
                            </View>
                        ) : (
                            announcements.filter(a => a.type === 'Mantenimiento').map((ann, i) => renderAnnouncementCard(ann, i))
                        )}
                    </View>
                )}

                {activeTab === 'Pagos' && (
                    <>
                        <View className="flex-row items-start gap-4 px-4 py-5 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/40">
                            <View className="items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 h-12 w-12 shadow-sm shadow-emerald-500/10">
                                <Ionicons name="checkmark-circle-outline" size={22} color="#059669" />
                            </View>
                            <View className="flex-1">
                                <View className="flex-row justify-between items-start mb-1">
                                    <Text className="text-base font-semibold leading-tight text-slate-900 dark:text-slate-100 flex-1 pr-2">Pago Confirmado</Text>
                                    <View className="h-2.5 w-2.5 rounded-full bg-primary mt-1.5"></View>
                                </View>
                                <Text className="text-slate-500 dark:text-slate-400 text-sm mb-2 leading-relaxed">Tu pago de Administración del mes de Octubre por $350.000 ha sido procesado con éxito.</Text>
                                <View className="flex-row items-center gap-2">
                                    <Text className="text-xs font-medium text-slate-400 dark:text-slate-500">Hace 2 horas</Text>
                                    <View className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                                        <Text className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider">Éxito</Text>
                                    </View>
                                </View>
                            </View>
                        </View>

                        <View className="flex-row items-start gap-4 px-4 py-5 border-b border-slate-100 dark:border-slate-800 bg-background-light dark:bg-background-dark">
                            <View className="items-center justify-center rounded-2xl bg-orange-50 dark:bg-orange-900/20 h-12 w-12 shadow-sm shadow-orange-500/10">
                                <Ionicons name="alert-circle-outline" size={22} color="#d97706" />
                            </View>
                            <View className="flex-1">
                                <View className="flex-row justify-between items-start mb-1">
                                    <Text className="text-base font-semibold leading-tight text-slate-900 dark:text-slate-100 flex-1 pr-2">Recordatorio de Pago</Text>
                                </View>
                                <Text className="text-slate-500 dark:text-slate-400 text-sm mb-2 leading-relaxed">Faltan 3 días para la fecha de corte de tu cuota de mantenimiento extraordinario.</Text>
                                <View className="flex-row items-center gap-2">
                                    <Text className="text-xs font-medium text-slate-400 dark:text-slate-500">28 Oct, 2023</Text>
                                </View>
                            </View>
                        </View>
                    </>
                )}

                {activeTab === 'Generales' && (
                    <View className="mt-2">
                        {isLoading && !refreshing && announcements.length === 0 ? (
                            <View className="p-6 items-center flex-1 justify-center">
                                <Text className="text-slate-500 dark:text-slate-400">Actualizando avisos...</Text>
                            </View>
                        ) : announcements.filter(a => a.type !== 'Mantenimiento').length === 0 ? (
                            <View className="p-6 items-center flex-1 justify-center">
                                <Text className="text-slate-500 dark:text-slate-400 text-center">No hay avisos recientes por parte de la administración.</Text>
                            </View>
                        ) : (
                            announcements.filter(a => a.type !== 'Mantenimiento').map((ann, i) => renderAnnouncementCard(ann, i))
                        )}
                    </View>
                )}
            </ScrollView>

            {/* Announcement Details Modal */}
            <Modal
                visible={!!selectedAnnouncement}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setSelectedAnnouncement(null)}
            >
                <View className="flex-1 bg-white dark:bg-slate-900">
                    <View className="flex-row items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                        <Text className="text-slate-900 dark:text-white text-lg font-black tracking-tight">{selectedAnnouncement?.type || 'Comunicado'}</Text>
                        <TouchableOpacity
                            onPress={() => setSelectedAnnouncement(null)}
                            className="size-10 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-800"
                        >
                            <Ionicons name="close" size={24} color="#64748b" />
                        </TouchableOpacity>
                    </View>
                    <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ paddingBottom: 60 }}>
                        <View className="items-center justify-center rounded-3xl bg-blue-50 dark:bg-blue-900/20 h-20 w-20 mb-6 border border-blue-100 dark:border-blue-800/50">
                            <Ionicons name={(selectedAnnouncement?.icon || 'information-circle-outline') as any} size={36} color="#2563eb" />
                        </View>
                        <Text className="text-slate-900 dark:text-white text-3xl font-black tracking-tight leading-tight mb-3">
                            {selectedAnnouncement?.title}
                        </Text>
                        <View className="flex-row items-center gap-2 mb-8 border-b border-slate-100 dark:border-slate-800 pb-6">
                            <Ionicons name="calendar-outline" size={14} color="#94a3b8" />
                            <Text className="text-sm font-bold text-slate-400 tracking-wide uppercase">
                                {selectedAnnouncement?.date || 'Reciente'}
                            </Text>
                            <Text className="text-sm font-bold text-slate-300 dark:text-slate-600 px-1">•</Text>
                            <Text className="text-sm font-bold text-primary tracking-wide uppercase">
                                Administración
                            </Text>
                        </View>
                        <Text className="text-slate-600 dark:text-slate-300 text-base leading-relaxed tracking-wide">
                            {selectedAnnouncement?.content || selectedAnnouncement?.description}
                        </Text>
                    </ScrollView>
                </View>
            </Modal>

        </SafeAreaView>
    );
}
