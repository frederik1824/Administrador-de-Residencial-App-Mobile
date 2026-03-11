import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Alert, Modal, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import useHaptics from '../hooks/useHaptics';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { useAuth } from '../context/AuthContext';
import { add, getAll, COLLECTIONS } from '../services/dbServices';
import EmptyState from '../components/EmptyState';

const AMENITIES = [
    {
        id: '1',
        name: 'Piscina Olímpica',
        image: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?q=80&w=800&auto=format&fit=crop',
        capacity: '20 personas',
        hours: '08:00 AM - 08:00 PM',
        price: 'Gratis'
    },
    {
        id: '2',
        name: 'Casa Club / Salón Social',
        image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=800&auto=format&fit=crop',
        capacity: '50 personas',
        hours: '10:00 AM - 12:00 AM',
        price: '$750.00 / hora'
    },
    {
        id: '3',
        name: 'Gimnasio Pro',
        image: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=800&auto=format&fit=crop',
        capacity: '10 personas',
        hours: '05:00 AM - 10:00 PM',
        price: 'Gratis'
    },
    {
        id: '4',
        name: 'Cancha de Pádel',
        image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=800&auto=format&fit=crop',
        capacity: '4 personas',
        hours: '07:00 AM - 09:00 PM',
        price: '$300.00 / sesión'
    }
];

const generateDates = () => {
    const dates = [];
    const today = new Date();
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    for (let i = 0; i < 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        dates.push({
            day: i === 0 ? 'Hoy' : days[d.getDay()],
            date: d.getDate().toString().padStart(2, '0'),
            monthLabel: `${months[d.getMonth()]} ${d.getFullYear()}`,
            fullDate: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        });
    }
    return dates;
};

const TIME_SLOTS = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'
];

export function AmenitiesScreen() {
    const navigation = useNavigation<any>();
    const { trigger } = useHaptics();
    const { user } = useAuth();

    const [dates] = useState(generateDates());
    const [selectedDateObj, setSelectedDateObj] = useState(dates[0]);

    const [activeTab, setActiveTab] = useState<'Explorar' | 'Mis Reservas'>('Explorar');
    const [myReservations, setMyReservations] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const [timeModalVisible, setTimeModalVisible] = useState(false);
    const [selectedAmenity, setSelectedAmenity] = useState<any>(null);
    const [startTime, setStartTime] = useState<string>('');
    const [endTime, setEndTime] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchMyReservations = useCallback(async () => {
        try {
            const data = await getAll(COLLECTIONS.RESERVATIONS);
            const myRes = data.filter((r: any) =>
                (r.residentEmail && r.residentEmail === user?.email) ||
                r.resident === user?.name
            );
            // Sort by date (newest first roughly)
            setMyReservations(myRes.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        } catch (error) {
            console.error(error);
        }
    }, [user]);

    useEffect(() => {
        if (activeTab === 'Mis Reservas') {
            fetchMyReservations();
        }
    }, [activeTab, fetchMyReservations]);

    const onRefresh = async () => {
        trigger('light');
        setRefreshing(true);
        await fetchMyReservations();
        setRefreshing(false);
    };

    const openTimeModal = (amenity: any) => {
        trigger('medium');
        setSelectedAmenity(amenity);
        setStartTime('');
        setEndTime('');
        setTimeModalVisible(true);
    };

    const confirmReservation = async () => {
        if (!startTime || !endTime) {
            trigger('error');
            Alert.alert('Incompleto', 'Por favor selecciona la hora de inicio y fin.');
            return;
        }

        if (startTime >= endTime) {
            trigger('error');
            Alert.alert('Horario Inválido', 'La hora de fin debe ser posterior a la de inicio.');
            return;
        }

        setIsSubmitting(true);
        try {
            const reservationData = {
                resident: user?.name || 'Residente App',
                residentEmail: user?.email || '',
                amenity: selectedAmenity.name,
                date: selectedDateObj.fullDate,
                time: `${startTime} - ${endTime}`,
                status: 'Pendiente',
                reservationId: `RSV-${Math.floor(Math.random() * 10000)}`
            };

            await add(COLLECTIONS.RESERVATIONS, reservationData);

            trigger('success');
            setTimeModalVisible(false);
            Alert.alert('¡Éxito!', 'Tu solicitud de reserva ha sido enviada a la administración. Podrás ver el estado en breve.');

            setActiveTab('Mis Reservas');
            fetchMyReservations();
        } catch (error) {
            console.log('Error creating reservation:', error);
            Alert.alert('Error', 'No se pudo crear la reserva en este momento.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusStyles = (status: string) => {
        if (status === 'Aprobada') return 'text-emerald-700 bg-emerald-100 dark:bg-emerald-500/20 dark:text-emerald-400';
        if (status === 'Rechazada') return 'text-red-700 bg-red-100 dark:bg-red-500/20 dark:text-red-400';
        return 'text-amber-700 bg-amber-100 dark:bg-amber-500/20 dark:text-amber-400';
    };

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            {/* Header Area */}
            <View className="px-6 py-4 flex-row items-center bg-white border-b border-slate-100 dark:bg-slate-900 dark:border-slate-800">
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
                    <Text className="text-slate-900 dark:text-white text-xl font-black tracking-tight leading-none">Amenidades</Text>
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Tu Espacio Vital</Text>
                </View>
                <TouchableOpacity
                    onPress={() => {
                        trigger('selection');
                        setActiveTab('Mis Reservas');
                    }}
                    className="size-10 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800 shadow-sm"
                >
                    <Ionicons name="receipt-outline" size={20} color={activeTab === 'Mis Reservas' ? '#137fec' : '#64748b'} />
                </TouchableOpacity>
            </View>

            {/* Custom Tabs */}
            <View className="px-6 pt-4 bg-white dark:bg-slate-900 pb-2">
                <View className="flex-row bg-slate-50 dark:bg-slate-800 p-1 rounded-2xl flex-1">
                    <TouchableOpacity
                        onPress={() => { trigger('light'); setActiveTab('Explorar'); }}
                        className={`flex-1 py-2 rounded-xl items-center ${activeTab === 'Explorar' ? 'bg-white shadow-sm dark:bg-slate-700' : ''}`}
                    >
                        <Text className={`font-bold text-sm ${activeTab === 'Explorar' ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>Explorar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => { trigger('light'); setActiveTab('Mis Reservas'); }}
                        className={`flex-1 py-2 rounded-xl items-center ${activeTab === 'Mis Reservas' ? 'bg-white shadow-sm dark:bg-slate-700' : ''}`}
                    >
                        <Text className={`font-bold text-sm ${activeTab === 'Mis Reservas' ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>Mis Reservas</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {activeTab === 'Explorar' ? (
                <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                    <View className="p-4 px-6 pt-6">
                        <Text className="text-2xl font-black text-slate-900 dark:text-white mb-1">Reserva tu espacio</Text>
                        <Text className="text-slate-500 dark:text-slate-400 mb-6 font-medium">Selecciona el área que deseas disfrutar en tu comunidad.</Text>

                        {/* Date Picker */}
                        <View className="flex-row items-center justify-between mb-4">
                            <Text className="text-[10px] uppercase font-black tracking-widest text-slate-400">Seleccionar Fecha</Text>
                            <Text className="text-[10px] font-bold text-primary">{selectedDateObj.monthLabel}</Text>
                        </View>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            className="mb-8"
                            contentContainerStyle={{ paddingRight: 20 }}
                        >
                            {dates.map((item, index) => {
                                const isSelected = selectedDateObj.fullDate === item.fullDate;
                                return (
                                    <Animated.View key={item.fullDate} entering={FadeInRight.delay(index * 50).springify()}>
                                        <TouchableOpacity
                                            onPress={() => {
                                                trigger('light');
                                                setSelectedDateObj(item);
                                            }}
                                            className={`mr-3 items-center justify-center w-[68px] h-24 rounded-[28px] ${isSelected ? 'bg-primary shadow-xl shadow-primary/40' : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800'}`}
                                        >
                                            <Text className={`text-[10px] font-black uppercase tracking-tighter ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>{item.day}</Text>
                                            <Text className={`text-2xl font-black mt-0.5 ${isSelected ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{item.date}</Text>
                                            {isSelected && <View className="w-1.5 h-1.5 rounded-full bg-white mt-1.5" />}
                                        </TouchableOpacity>
                                    </Animated.View>
                                );
                            })}
                        </ScrollView>

                        {/* Amenities List */}
                        <View className="gap-8">
                            {AMENITIES.map((amenity, index) => (
                                <Animated.View
                                    key={amenity.id}
                                    entering={FadeInDown.delay(index * 100).springify()}
                                    className="bg-white dark:bg-slate-900 rounded-[40px] overflow-hidden border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-black/20"
                                >
                                    <View className="relative">
                                        <Image
                                            source={{ uri: amenity.image }}
                                            className="w-full h-56"
                                            style={{ resizeMode: 'cover' }}
                                        />
                                        <View className="absolute top-4 right-4 bg-white/90 dark:bg-slate-900/90 px-4 py-2 rounded-2xl blur-md backdrop-blur-md shadow-sm">
                                            <Text className="text-slate-900 dark:text-white text-xs font-black">{amenity.price}</Text>
                                        </View>
                                    </View>

                                    <View className="p-6 bg-white dark:bg-slate-900">
                                        <View className="mb-4">
                                            <Text className="text-2xl font-black text-slate-900 dark:text-white mb-1">{amenity.name}</Text>
                                            <View className="flex-row items-center gap-4 mt-2">
                                                <View className="flex-row items-center bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
                                                    <Ionicons name="people-sharp" size={14} color="#137fec" />
                                                    <Text className="text-slate-600 dark:text-slate-300 text-xs font-bold ml-1.5">{amenity.capacity}</Text>
                                                </View>
                                                <View className="flex-row items-center bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
                                                    <Ionicons name="time-sharp" size={14} color="#137fec" />
                                                    <Text className="text-slate-600 dark:text-slate-300 text-xs font-bold ml-1.5">{amenity.hours.split(' - ')[0]}</Text>
                                                </View>
                                            </View>
                                        </View>

                                        <TouchableOpacity
                                            onPress={() => openTimeModal(amenity)}
                                            activeOpacity={0.8}
                                            className="h-14 rounded-[20px] flex-row items-center justify-center bg-primary shadow-lg shadow-primary/30"
                                        >
                                            <Ionicons name="calendar-clear" size={20} color="#fff" />
                                            <Text className="text-white font-black text-base ml-2">Agendar Espacio</Text>
                                        </TouchableOpacity>
                                    </View>
                                </Animated.View>
                            ))}
                        </View>
                    </View>
                    <View className="h-24" />
                </ScrollView>
            ) : (
                <View className="flex-1 bg-background-light dark:bg-background-dark">
                    <ScrollView
                        className="flex-1 pt-6 px-6"
                        showsVerticalScrollIndicator={false}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563eb" />}
                    >
                        {myReservations.length === 0 ? (
                            <View className="mt-10">
                                <EmptyState
                                    icon="calendar-outline"
                                    title="Sin reservas"
                                    description="No tienes reservas actualmente. Explora las amenidades para agendar un espacio."
                                />
                            </View>
                        ) : (
                            <View className="gap-4 pb-24">
                                {myReservations.map((res: any, index: number) => (
                                    <Animated.View
                                        entering={FadeInDown.delay(index * 50)}
                                        key={res.id || index}
                                        className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm"
                                    >
                                        <View className="flex-row justify-between items-start mb-3">
                                            <View className="flex-1 pr-4">
                                                <Text className="text-lg font-black text-slate-900 dark:text-white" numberOfLines={1}>{res.amenity}</Text>
                                                <Text className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">Ref: {res.reservationId}</Text>
                                            </View>
                                            <View className={`px-2.5 py-1 rounded-full ${getStatusStyles(res.status)}`}>
                                                <Text className="text-[10px] font-bold uppercase tracking-wider">{res.status}</Text>
                                            </View>
                                        </View>

                                        <View className="h-px bg-slate-50 dark:bg-slate-800 my-3" />

                                        <View className="flex-row gap-4">
                                            <View className="flex-row items-center">
                                                <Ionicons name="calendar" size={16} color="#64748b" />
                                                <Text className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1.5">{res.date}</Text>
                                            </View>
                                            <View className="flex-row items-center">
                                                <Ionicons name="time" size={16} color="#64748b" />
                                                <Text className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1.5">{res.time}</Text>
                                            </View>
                                        </View>
                                    </Animated.View>
                                ))}
                            </View>
                        )}
                    </ScrollView>
                </View>
            )}

            {/* Time Selection Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={timeModalVisible}
                onRequestClose={() => setTimeModalVisible(false)}
            >
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white dark:bg-slate-900 rounded-t-[40px] px-6 pb-12 pt-8 shadow-2xl h-[80%]">
                        <View className="flex-row justify-between items-center mb-6">
                            <Text className="text-2xl font-black text-slate-900 dark:text-white">Horario de Reserva</Text>
                            <TouchableOpacity
                                onPress={() => setTimeModalVisible(false)}
                                className="size-10 bg-slate-100 dark:bg-slate-800 items-center justify-center rounded-full"
                            >
                                <Ionicons name="close" size={24} color="#64748b" />
                            </TouchableOpacity>
                        </View>

                        {selectedAmenity && (
                            <View className="mb-6 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl">
                                <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Amenidad</Text>
                                <Text className="text-lg font-black text-slate-900 dark:text-white">{selectedAmenity.name}</Text>
                                <View className="flex-row gap-4 mt-2">
                                    <Text className="text-xs font-bold text-slate-500">🗓 {selectedDateObj.day}, {selectedDateObj.date} {selectedDateObj.monthLabel}</Text>
                                </View>
                            </View>
                        )}

                        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
                            <Text className="text-sm font-black text-slate-900 dark:text-white mb-3">Hora de Inicio</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6 flex-grow-0" contentContainerStyle={{ paddingRight: 20 }}>
                                {TIME_SLOTS.map(t => (
                                    <TouchableOpacity
                                        key={`start-${t}`}
                                        onPress={() => { trigger('selection'); setStartTime(t); }}
                                        className={`mr-3 py-3 px-5 rounded-xl border ${startTime === t ? 'bg-primary border-primary' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}
                                    >
                                        <Text className={`font-bold ${startTime === t ? 'text-white' : 'text-slate-600 dark:text-slate-300'}`}>{t}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>

                            <Text className="text-sm font-black text-slate-900 dark:text-white mb-3 mt-4">Hora de Finalización</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6 flex-grow-0" contentContainerStyle={{ paddingRight: 20 }}>
                                {TIME_SLOTS.map(t => (
                                    <TouchableOpacity
                                        key={`end-${t}`}
                                        onPress={() => { trigger('selection'); setEndTime(t); }}
                                        className={`mr-3 py-3 px-5 rounded-xl border ${endTime === t ? 'bg-primary border-primary' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}
                                    >
                                        <Text className={`font-bold ${endTime === t ? 'text-white' : 'text-slate-600 dark:text-slate-300'}`}>{t}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </ScrollView>

                        <View className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <TouchableOpacity
                                onPress={confirmReservation}
                                disabled={isSubmitting || !startTime || !endTime}
                                className={`h-14 rounded-2xl flex-row items-center justify-center ${(!startTime || !endTime) ? 'bg-slate-200 dark:bg-slate-800' : 'bg-primary shadow-lg shadow-primary/30'}`}
                            >
                                {isSubmitting ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text className={`font-black text-base ${(!startTime || !endTime) ? 'text-slate-400 dark:text-slate-500' : 'text-white'}`}>
                                        Confirmar Solicitud
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
