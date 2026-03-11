import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import useHaptics from '../hooks/useHaptics';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useAuth } from '../context/AuthContext';
import { add, getAll, COLLECTIONS } from '../services/dbServices';

export function MaintenanceScreen() {
    const navigation = useNavigation<any>();
    const { trigger } = useHaptics();
    const { user } = useAuth();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('Media');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [tickets, setTickets] = useState<any[]>([]);
    const [isLoadingText, setIsLoadingText] = useState(true);

    const fetchTickets = async () => {
        try {
            const data = await getAll(COLLECTIONS.TICKETS);
            // Filter by user or just show all for demo
            setTickets((data as any[]).sort((a, b) => new Date(b.createdAt?.seconds || b.date).getTime() - new Date(a.createdAt?.seconds || a.date).getTime()));
        } catch (error) {
            console.log('Error fetching tickets', error);
        } finally {
            setIsLoadingText(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    const handlePublish = async () => {
        if (!title.trim() || !description.trim()) {
            Alert.alert('Faltan datos', 'Por favor ingresa un título y una descripción.');
            return;
        }

        setIsSubmitting(true);
        try {
            const today = new Date().toLocaleDateString('es-ES', {
                day: '2-digit', month: 'short', year: 'numeric'
            });

            await add(COLLECTIONS.TICKETS, {
                resident: user?.name || 'Residente App',
                unit: 'A-12', // Mock unit
                issue: title,
                description: description,
                priority: priority,
                status: 'Abierto',
                date: today,
                ticketId: `REQ-${Math.floor(Math.random() * 10000)}`
            });

            trigger('success');
            setTitle('');
            setDescription('');
            setPriority('Media');
            Alert.alert('Enviado', 'Tu reporte ha sido enviado. La administración lo revisará pronto.');
            fetchTickets();
        } catch (error) {
            Alert.alert('Error', 'No se pudo enviar el reporte.');
        } finally {
            setIsSubmitting(false);
        }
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
                    <Text className="text-slate-900 dark:text-white text-xl font-black tracking-tight leading-none">Mantenimiento</Text>
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Gestión de Alertas</Text>
                </View>
                <TouchableOpacity
                    onPress={() => trigger('selection')}
                    className="size-10 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800 shadow-sm"
                >
                    <Ionicons name="options-outline" size={20} color="#64748b" />
                </TouchableOpacity>
            </View>

            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 40 }}
            >
                <View className="p-6">
                    {/* Form Section */}
                    <Animated.View entering={FadeInDown.delay(100).springify()} className="mb-10">
                        <Text className="text-2xl font-black text-slate-900 dark:text-white mb-2">Crear Reporte</Text>
                        <Text className="text-slate-500 dark:text-slate-400 mb-6">Informa a la administración sobre cualquier novedad, daño o PQRS.</Text>

                        <View className="space-y-5">
                            <View>
                                <Text className="text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2 ml-1">Asunto / Título</Text>
                                <TextInput
                                    className="w-full h-14 px-5 rounded-[20px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white font-bold"
                                    placeholder="Ej: Fuga de agua en pasillo"
                                    placeholderTextColor="#94a3b8"
                                    value={title}
                                    onChangeText={setTitle}
                                />
                            </View>

                            <View>
                                <Text className="text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2 ml-1">Descripción Detallada</Text>
                                <TextInput
                                    className="w-full px-5 py-4 rounded-[24px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white font-medium min-h-[120px]"
                                    placeholder="Describe el alcance y horario del servicio..."
                                    placeholderTextColor="#94a3b8"
                                    multiline
                                    textAlignVertical="top"
                                    value={description}
                                    onChangeText={setDescription}
                                />
                            </View>

                            <View className="flex-row gap-4">
                                <View className="flex-1">
                                    <Text className="text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2 ml-1">Prioridad</Text>
                                    <TouchableOpacity
                                        onPress={() => {
                                            // Toggle priorirty for demo purposes
                                            setPriority(p => p === 'Alta' ? 'Media' : p === 'Media' ? 'Baja' : 'Alta');
                                        }}
                                        className="w-full h-14 px-5 rounded-[20px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex-row items-center justify-between"
                                    >
                                        <Text className={`font-bold ${priority === 'Alta' ? 'text-red-500' : priority === 'Media' ? 'text-amber-500' : 'text-emerald-500'}`}>
                                            {priority}
                                        </Text>
                                        <Ionicons name="refresh" size={16} color="#94a3b8" />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <TouchableOpacity
                                onPress={handlePublish}
                                activeOpacity={0.8}
                                disabled={isSubmitting}
                                className={`h-16 rounded-[24px] flex-row items-center justify-center shadow-xl shadow-primary/30 mt-4 ${isSubmitting ? 'bg-primary/50' : 'bg-primary'}`}
                            >
                                {isSubmitting ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <>
                                        <Ionicons name="send" size={18} color="#fff" />
                                        <Text className="text-white font-black text-lg ml-2">Enviar Reporte</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    </Animated.View>

                    {/* Timeline History */}
                    <View>
                        <View className="flex-row items-center justify-between mb-6 px-1">
                            <Text className="text-xl font-black text-slate-900 dark:text-white">Mis Reportes</Text>
                            <TouchableOpacity onPress={fetchTickets}>
                                <Text className="text-primary text-xs font-black">Actualizar</Text>
                            </TouchableOpacity>
                        </View>

                        <View className="space-y-6">
                            {isLoadingText ? (
                                <ActivityIndicator color="#137fec" />
                            ) : tickets.length === 0 ? (
                                <Text className="text-center text-slate-500 font-medium py-4">Aún no has creado reportes.</Text>
                            ) : (
                                tickets.map((t, i) => (
                                    <Animated.View key={t.id} entering={FadeInUp.delay(i * 100).springify()} className="flex-row">
                                        <View className="items-center mr-4">
                                            <View className={`size-10 rounded-2xl items-center justify-center border ${t.status === 'Abierto' ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/50' :
                                                t.status === 'En Progreso' ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-100 dark:border-blue-900/50' :
                                                    'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/50'
                                                }`}>
                                                <Ionicons name={
                                                    t.status === 'Abierto' ? 'warning-outline' :
                                                        t.status === 'En Progreso' ? 'build-outline' : 'checkmark-circle-outline'
                                                } size={18} color={
                                                    t.status === 'Abierto' ? '#f59e0b' :
                                                        t.status === 'En Progreso' ? '#3b82f6' : '#10b981'
                                                } />
                                            </View>
                                            {i !== tickets.length - 1 && (
                                                <View className="w-0.5 flex-1 bg-slate-100 dark:bg-slate-800 my-2" />
                                            )}
                                        </View>
                                        <View className="flex-1 pb-8">
                                            <View className="flex-row justify-between items-center mb-1">
                                                <Text className="text-base font-black text-slate-900 dark:text-white flex-1 pr-2">{t.issue}</Text>
                                                <Text className="text-[10px] font-bold text-slate-400">{t.date}</Text>
                                            </View>
                                            <Text className="text-sm text-slate-500 dark:text-slate-400 mb-2 leading-5" numberOfLines={2}>{t.description}</Text>
                                            <View className="flex-row items-center justify-between">
                                                <View className={`px-3 py-1 rounded-full border ${t.status === 'Abierto' ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-100/50' :
                                                    t.status === 'En Progreso' ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-100/50' :
                                                        'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100/50'
                                                    }`}>
                                                    <Text className={`text-[10px] font-black uppercase ${t.status === 'Abierto' ? 'text-amber-600 dark:text-amber-400' :
                                                        t.status === 'En Progreso' ? 'text-blue-600 dark:text-blue-400' :
                                                            'text-emerald-600 dark:text-emerald-400'
                                                        }`}>{t.status}</Text>
                                                </View>
                                                <Text className="text-[10px] font-bold text-slate-400">{t.ticketId}</Text>
                                            </View>
                                        </View>
                                    </Animated.View>
                                ))
                            )}
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
