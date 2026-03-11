import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Modal, TextInput, Alert, Platform, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { CustomInput } from '../components/CustomInput';
import { CustomButton } from '../components/CustomButton';
import { KeyboardAvoidingWrapper } from '../components/KeyboardAvoidingWrapper';
import GuestCard from '../components/GuestCard';
import EmptyState from '../components/EmptyState';
import useHaptics from '../hooks/useHaptics';
import { getAll, add, update, remove, COLLECTIONS } from '../services/dbServices';
import { useAuth } from '../context/AuthContext';

export function GuestsScreen() {
    const navigation = useNavigation<any>();
    const { trigger } = useHaptics();
    const { user } = useAuth();

    // API data for guests
    const [guests, setGuests] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const fetchGuests = useCallback(async () => {
        try {
            const data = await getAll(COLLECTIONS.GUESTS);
            // We show guests for this user
            const myGuests = data.filter((g: any) => g.residentEmail === user?.email || user?.role === 'admin');
            setGuests(myGuests);
        } catch (error) {
            console.error(error);
        }
    }, [user]);

    useEffect(() => {
        fetchGuests();
    }, [fetchGuests]);

    const onRefresh = async () => {
        trigger('light');
        setRefreshing(true);
        await fetchGuests();
        setRefreshing(false);
    };

    const [modalVisible, setModalVisible] = useState(false);
    const [editingGuest, setEditingGuest] = useState<any>(null);
    const [newGuestName, setNewGuestName] = useState('');
    const [newGuestDoc, setNewGuestDoc] = useState('');
    const [newGuestDate, setNewGuestDate] = useState('');

    const [qrModalVisible, setQRModalVisible] = useState(false);
    const [selectedGuestForQR, setSelectedGuestForQR] = useState<any>(null);

    const handleSaveGuest = async () => {
        if (!newGuestName || !newGuestDoc) {
            trigger('error');
            Alert.alert('Error', 'Por favor llena todos los campos obligatorios.');
            return;
        }

        setIsSaving(true);
        try {
            if (editingGuest) {
                // Update existing guest
                await update(COLLECTIONS.GUESTS, editingGuest.id, {
                    name: newGuestName,
                    document: newGuestDoc,
                    date: newGuestDate || editingGuest.date
                });
                trigger('success');
            } else {
                // Add new guest
                await add(COLLECTIONS.GUESTS, {
                    name: newGuestName,
                    document: newGuestDoc,
                    date: newGuestDate || new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
                    status: 'Activo',
                    residentName: user?.name || 'Unknown',
                    residentEmail: user?.email || 'Unknown',
                    unit: user?.apartment || 'Unknown'
                });
                trigger('success');
            }
            fetchGuests();
            closeModal();
        } catch (error) {
            Alert.alert('Error', 'No se pudo guardar la información del invitado.');
        } finally {
            setIsSaving(false);
        }
    };

    const closeModal = () => {
        setModalVisible(false);
        setEditingGuest(null);
        setNewGuestName('');
        setNewGuestDoc('');
        setNewGuestDate('');
    };

    const handleShowQR = (guest: any) => {
        trigger('medium');
        setSelectedGuestForQR(guest);
        setQRModalVisible(true);
    };

    const closeQRModal = () => {
        setQRModalVisible(false);
        setSelectedGuestForQR(null);
    };

    const openEditModal = (guest: any) => {
        setEditingGuest(guest);
        setNewGuestName(guest.name);
        setNewGuestDoc(guest.document);
        setNewGuestDate(guest.date);
        setModalVisible(true);
    };

    const handleDeleteGuest = async (id: string) => {
        trigger('heavy');
        try {
            await remove(COLLECTIONS.GUESTS, id);
            fetchGuests();
        } catch (error) {
            Alert.alert('Error', 'No se pudo eliminar al invitado.');
        }
    };

    const handleToggleStatus = async (guest: any) => {
        trigger('medium');
        try {
            const newStatus = guest.status === 'Activo' ? 'Inactivo' : 'Activo';
            await update(COLLECTIONS.GUESTS, guest.id, { status: newStatus });
            fetchGuests();
        } catch (error) {
            Alert.alert('Error', 'No se pudo cambiar el estado.');
        }
    };

    const handleGuestOptions = (guest: any) => {
        trigger('light');
        Alert.alert(
            guest.name,
            '¿Qué deseas hacer con este invitado?',
            [
                {
                    text: 'Editar Información',
                    onPress: () => openEditModal(guest),
                },
                {
                    text: guest.status === 'Activo' ? 'Desactivar Acceso' : 'Activar Acceso',
                    onPress: () => handleToggleStatus(guest),
                },
                {
                    text: 'Eliminar',
                    onPress: () => {
                        Alert.alert(
                            'Eliminar Invitado',
                            '¿Estás seguro de que deseas eliminar este registro?',
                            [
                                { text: 'Cancelar', style: 'cancel' },
                                { text: 'Eliminar', style: 'destructive', onPress: () => handleDeleteGuest(guest.id) }
                            ]
                        );
                    },
                    style: 'destructive',
                },
                { text: 'Cancelar', style: 'cancel' },
            ],
            { cancelable: true }
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            {/* Header Area */}
            <View className="px-6 py-5 flex-row items-center bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    className="size-10 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800 mr-4"
                >
                    <Ionicons name="chevron-back" size={20} color="#137fec" />
                </TouchableOpacity>
                <View className="flex-1">
                    <Text className="text-slate-900 dark:text-white text-xl font-black tracking-tighter leading-tight">Invitados</Text>
                    <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Seguridad y Acceso</Text>
                </View>
            </View>

            <ScrollView
                className="flex-1 px-6 py-6" showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563eb" colors={['#2563eb']} />}
            >
                {/* Information Header */}
                <View className="mb-8">
                    <Text className="text-slate-900 dark:text-white text-2xl font-black tracking-tight mb-2">Gestionar Accesos</Text>
                    <Text className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                        Autoriza el ingreso de familiares, amigos o servicios. Los invitados activos podrán entrar con su pase digital de forma ágil.
                    </Text>
                </View>

                {/* Add Guest Button */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    className="flex-row items-center justify-center bg-primary rounded-[28px] py-5 mb-10 shadow-xl shadow-primary/30"
                    onPress={() => {
                        trigger('medium');
                        setModalVisible(true);
                    }}
                >
                    <Ionicons name="add-circle" size={22} color="#ffffff" className="mr-2" />
                    <Text className="text-white font-black text-base tracking-tight">Registrar Nuevo Invitado</Text>
                </TouchableOpacity>

                {/* List Header */}
                <View className="flex-row items-center justify-between mb-4 px-1">
                    <Text className="text-slate-900 dark:text-white font-black text-lg tracking-tight">Tus Registros</Text>
                    <View className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                        <Text className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest">{guests.length}</Text>
                    </View>
                </View>

                <View className="gap-1">
                    {guests.length > 0 ? (
                        guests.map((guest, index) => (
                            <GuestCard
                                key={guest.id}
                                guest={guest}
                                index={index}
                                onMenuPress={() => handleGuestOptions(guest)}
                                onQRPress={() => handleShowQR(guest)}
                            />
                        ))
                    ) : (
                        <EmptyState
                            icon="people-outline"
                            title="Sin invitados"
                            description="Tus invitados frecuentes aparecerán aquí para un ingreso más rápido."
                            actionLabel="Registrar ahora"
                            onAction={() => {
                                trigger('medium');
                                setEditingGuest(null);
                                setModalVisible(true);
                            }}
                        />
                    )}
                </View>

                {/* Bottom Spacer */}
                <View className="h-32" />
            </ScrollView>

            {/* Create Guest Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <KeyboardAvoidingWrapper style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
                    <View className="flex-1 justify-end">
                        <View className="bg-white dark:bg-slate-900 rounded-t-[40px] p-8 shadow-2xl">
                            <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full self-center mb-8" />

                            <View className="flex-row justify-between items-center mb-8">
                                <View>
                                    <Text className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                                        {editingGuest ? 'Editar Información' : 'Nuevo Registro'}
                                    </Text>
                                    <Text className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Autorización de Ingreso</Text>
                                </View>
                                <TouchableOpacity onPress={closeModal} className="size-10 bg-slate-100 dark:bg-slate-800 rounded-full items-center justify-center">
                                    <Ionicons name="close" size={22} color="#64748b" />
                                </TouchableOpacity>
                            </View>

                            <View className="space-y-6 mb-8 flex-col gap-2">
                                <CustomInput
                                    label="Nombre Completo"
                                    placeholder="Ej. Juan Pérez"
                                    value={newGuestName}
                                    onChangeText={setNewGuestName}
                                    icon="person-outline"
                                />

                                <CustomInput
                                    label="Documento / ID"
                                    placeholder="Ej. CC 12345678"
                                    value={newGuestDoc}
                                    onChangeText={setNewGuestDoc}
                                    icon="card-outline"
                                />

                                <CustomInput
                                    label="Fecha o Evento"
                                    placeholder="Ej. 25 Oct 2023"
                                    value={newGuestDate}
                                    onChangeText={setNewGuestDate}
                                    icon="calendar-outline"
                                />
                            </View>

                            <CustomButton
                                title={editingGuest ? "Guardar Cambios" : "Crear Invitación"}
                                onPress={handleSaveGuest}
                                disabled={isSaving}
                                icon={isSaving ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />}
                            />

                            <View className="h-6" />
                        </View>
                    </View>
                </KeyboardAvoidingWrapper>
            </Modal>

            {/* QR Modal (Apple Wallet Style) */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={qrModalVisible}
                onRequestClose={closeQRModal}
            >
                <View className="flex-1 justify-center items-center bg-black/80 px-6">
                    <View className="bg-white dark:bg-slate-900 w-full rounded-[40px] overflow-hidden shadow-2xl">
                        {/* Ticket Top */}
                        <View className="bg-primary p-8 items-center pt-10">
                            <View className="bg-white/20 p-4 rounded-3xl mb-4 border border-white/20">
                                <Ionicons name="shield-checkmark-outline" size={28} color="#ffffff" />
                            </View>
                            <Text className="text-white text-xl font-black tracking-tight text-center">Pase de Acceso</Text>
                            <Text className="text-white/60 text-[10px] font-black uppercase tracking-widest mt-1">Portal Residente Stitch</Text>
                        </View>

                        {/* Ticket Divider */}
                        <View className="flex-row items-center px-[-20px] h-10 bg-white dark:bg-slate-900 justify-between">
                            <View className="size-6 rounded-full bg-black/80 -ml-3" />
                            <View className="flex-1 border-b-2 border-dashed border-slate-100 dark:border-slate-800 mx-2" />
                            <View className="size-6 rounded-full bg-black/80 -mr-3" />
                        </View>

                        {/* Ticket Bottom */}
                        <View className="p-8 items-center bg-white dark:bg-slate-900">
                            <View className="bg-white p-4 rounded-[32px] border border-slate-100 mb-8 shadow-inner items-center justify-center">
                                <Image
                                    source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=StitchAccess:${selectedGuestForQR?.id}` }}
                                    className="w-52 h-52"
                                    style={{ resizeMode: 'contain' }}
                                />
                                <View className="mt-4 flex-row items-center border-t border-slate-50 pt-3 w-full justify-center">
                                    <Text className="text-slate-300 font-bold text-[8px] tracking-[4px] uppercase">Verify ID: {selectedGuestForQR?.id?.slice(-8)}</Text>
                                </View>
                            </View>

                            <Text className="text-2xl font-black text-slate-900 dark:text-white mb-1 tracking-tighter">{selectedGuestForQR?.name}</Text>
                            <Text className="text-slate-400 dark:text-slate-500 font-black text-[10px] uppercase tracking-widest mb-6">{selectedGuestForQR?.document}</Text>

                            <View className="bg-slate-50 dark:bg-slate-800 py-3 px-6 rounded-2xl flex-row items-center mb-8 w-full justify-center">
                                <Ionicons name="time-outline" size={16} color="#137fec" />
                                <Text className="text-slate-900 dark:text-white font-black text-xs ml-2 tracking-tight">Acceso: {selectedGuestForQR?.date}</Text>
                            </View>

                            <View className="flex-row gap-3 w-full">
                                <TouchableOpacity
                                    onPress={closeQRModal}
                                    className="flex-1 bg-slate-100 dark:bg-slate-800 py-4 rounded-2xl items-center justify-center"
                                >
                                    <Text className="text-slate-600 dark:text-slate-400 font-black text-sm uppercase tracking-widest">Cerrar</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => {
                                        trigger('success');
                                        Alert.alert('Enviado', 'El pase digital ha sido compartido con tu invitado.');
                                    }}
                                    className="flex-2 bg-primary py-4 rounded-2xl flex-row items-center justify-center px-6 shadow-lg shadow-primary/30"
                                >
                                    <Ionicons name="share-social" size={18} color="#fff" className="mr-2" />
                                    <Text className="text-white font-black text-sm uppercase tracking-widest">Compartir</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View className="h-4 bg-white dark:bg-slate-900" />
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
