import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Modal, Platform, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useAuth } from '../context/AuthContext';
import { CustomInput } from '../components/CustomInput';
import { CustomButton } from '../components/CustomButton';
import { KeyboardAvoidingWrapper } from '../components/KeyboardAvoidingWrapper';
import * as ImagePicker from 'expo-image-picker';
import { RoleGuard } from '../components/RoleGuard';
import useHaptics from '../hooks/useHaptics';
import Animated, { FadeInDown } from 'react-native-reanimated';

export function ProfileScreen() {
    const navigation = useNavigation<any>();
    const { logout, user, updateUser, isBiometricEnabled, toggleBiometric } = useAuth();
    const { trigger } = useHaptics();

    const [modalVisible, setModalVisible] = useState(false);
    const [editName, setEditName] = useState(user?.name || '');
    const [editApartment, setEditApartment] = useState(user?.apartment || '');
    const [editEmail, setEditEmail] = useState(user?.email || '');
    const [editPhone, setEditPhone] = useState(user?.phone || '');
    const [editAvatar, setEditAvatar] = useState(user?.avatar || '');

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            setEditAvatar(result.assets[0].uri);
        }
    };

    const handleSaveProfile = () => {
        updateUser({
            name: editName,
            apartment: editApartment,
            email: editEmail,
            phone: editPhone,
            avatar: editAvatar
        });
        setModalVisible(false);
    };

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            {/* Header */}
            <View className="flex-row items-center px-4 py-4 justify-between bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
                <TouchableOpacity
                    className="size-10 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800"
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="chevron-back" size={20} color="#137fec" />
                </TouchableOpacity>
                <Text className="text-slate-900 dark:text-white text-lg font-black tracking-tight flex-1 text-center pr-10">
                    Mi Perfil
                </Text>
            </View>

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {/* Profile Hero */}
                <Animated.View entering={FadeInDown.duration(600)} className="px-6 py-8">
                    <View className="items-center">
                        <View className="relative">
                            <View className="p-1 rounded-full border-2 border-primary/20 bg-white dark:bg-slate-900">
                                <Image
                                    source={{ uri: user?.avatar || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAsU5qChHiujMWt7Pk9iYjdMW7FQjKTizhE4UX-YMmx4PCEbqeHDKn0zPOzZuidWDIBkLhP1sja8XpotVOVexdoDWqU0syq039DF5KbnpJ3yigdI8ZGjCUou1VDjlY_4sQ_DWJN6LQky6KeX1i_KhMJrV8wIrEWNANwylKP0DTlDuitN8HYbFoA3Aev_G_UDUkv9j4KNQ5sQVHGC4XYusKb272mDwCiMFQxFrMoHw9G2gE1WzZWxiRoEV6WKnPVB00fdHJaxSdQPqw' }}
                                    className="h-32 w-32 rounded-full"
                                />
                            </View>
                            <TouchableOpacity
                                onPress={pickImage}
                                className="absolute bottom-1 right-1 bg-primary p-2.5 rounded-full border-4 border-white dark:border-slate-900 items-center justify-center shadow-lg"
                            >
                                <Ionicons name="camera" size={16} color="#ffffff" />
                            </TouchableOpacity>
                        </View>

                        <View className="items-center mt-6">
                            <Text className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white">
                                {user?.name || 'Carlos Jiménez'}
                            </Text>
                            <View className="flex-row items-center mt-1">
                                <View className="bg-primary/10 px-3 py-1 rounded-full flex-row items-center">
                                    <Ionicons name="home" size={12} color="#137fec" />
                                    <Text className="text-[#137fec] text-xs font-black ml-1 uppercase tracking-wider">
                                        {user?.apartment || 'Torre A • 502'}
                                    </Text>
                                </View>
                            </View>
                        </View>

                        <TouchableOpacity
                            activeOpacity={0.8}
                            className="mt-6 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 py-3.5 px-8 rounded-2xl flex-row items-center"
                            onPress={() => {
                                trigger('light');
                                setEditName(user?.name || '');
                                setEditApartment(user?.apartment || '');
                                setEditEmail(user?.email || '');
                                setEditPhone(user?.phone || '');
                                setEditAvatar(user?.avatar || '');
                                setModalVisible(true);
                            }}
                        >
                            <Ionicons name="create-outline" size={18} color="#137fec" />
                            <Text className="text-[#137fec] text-sm font-black ml-2 uppercase tracking-widest">
                                Editar Perfil
                            </Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                {/* Information Sections - Grouped Inset Style */}
                <View className="px-6 space-y-6 mt-4 pb-32">

                    <View>
                        <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[2px] mb-3 ml-1">
                            Información de Contacto
                        </Text>
                        <View className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
                            {/* Email Item */}
                            <View className="flex-row items-center gap-4 p-4 border-b border-slate-50 dark:border-slate-800/50">
                                <View className="items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-900/10 h-11 w-11 shadow-inner">
                                    <Ionicons name="mail" size={20} color="#137fec" />
                                </View>
                                <View className="flex-1">
                                    <Text className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Correo</Text>
                                    <Text className="text-sm font-bold text-slate-900 dark:text-slate-100" numberOfLines={1}>
                                        {user?.email || 'carlos.jimenez@email.com'}
                                    </Text>
                                </View>
                                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                            </View>

                            {/* Phone Item */}
                            <View className="flex-row items-center gap-4 p-4">
                                <View className="items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-900/10 h-11 w-11 shadow-inner">
                                    <Ionicons name="call" size={20} color="#10b981" />
                                </View>
                                <View className="flex-1">
                                    <Text className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Teléfono</Text>
                                    <Text className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                        {user?.phone || '+52 55 1234 5678'}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    <View>
                        <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[2px] mb-3 ml-1">
                            Preferencias
                        </Text>
                        <View className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
                            <RoleGuard allowedRoles={['admin']}>
                                <TouchableOpacity
                                    activeOpacity={0.7}
                                    className="flex-row items-center gap-4 p-4 border-b border-slate-50 dark:border-slate-800/50"
                                    onPress={() => navigation.navigate('Maintenance')}
                                >
                                    <View className="items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-900/10 h-11 w-11">
                                        <Ionicons name="build" size={20} color="#f59e0b" />
                                    </View>
                                    <Text className="flex-1 text-sm font-black text-slate-900 dark:text-slate-100">Mantenimiento</Text>
                                    <Ionicons name="chevron-forward" size={18} color="#cbd5e1" />
                                </TouchableOpacity>
                            </RoleGuard>

                            <TouchableOpacity
                                activeOpacity={0.7}
                                className="flex-row items-center gap-4 p-4"
                                onPress={() => navigation.navigate('NotificationSettings')}
                            >
                                <View className="items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800 h-11 w-11">
                                    <Ionicons name="notifications" size={20} color="#64748b" />
                                </View>
                                <Text className="flex-1 text-sm font-black text-slate-900 dark:text-slate-100">Notificaciones</Text>
                                <Ionicons name="chevron-forward" size={18} color="#cbd5e1" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View>
                        <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[2px] mb-3 ml-1">
                            Seguridad
                        </Text>
                        <View className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
                            <View className="flex-row items-center gap-4 p-4">
                                <View className="items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-900/10 h-11 w-11">
                                    <Ionicons name="finger-print" size={20} color="#6366f1" />
                                </View>
                                <View className="flex-1">
                                    <Text className="text-sm font-black text-slate-900 dark:text-slate-100">Acceso Biométrico</Text>
                                    <Text className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Face ID / Huella</Text>
                                </View>
                                <Switch
                                    value={isBiometricEnabled}
                                    onValueChange={(val) => {
                                        trigger('medium');
                                        toggleBiometric(val);
                                    }}
                                    trackColor={{ false: '#f1f5f9', true: '#137fec' }}
                                    thumbColor={Platform.OS === 'ios' ? undefined : '#f8fafc'}
                                />
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity
                        activeOpacity={0.8}
                        className="w-full flex-row items-center justify-center gap-2 py-5 px-4 rounded-3xl border border-rose-100 dark:border-rose-900/20 bg-rose-50/50 dark:bg-rose-950/10"
                        onPress={() => {
                            trigger('heavy');
                            logout();
                        }}
                    >
                        <Ionicons name="log-out-outline" size={20} color="#f43f5e" />
                        <Text className="text-rose-500 font-black text-sm uppercase tracking-widest">Cerrar Sesión</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Edit Profile Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <KeyboardAvoidingWrapper style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <View className="flex-1 justify-end">
                        <View className="bg-white dark:bg-slate-900 rounded-t-[40px] p-8 shadow-2xl">
                            <View className="flex-row justify-between items-center mb-8">
                                <Text className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Editar Perfil</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)} className="size-10 bg-slate-100 dark:bg-slate-800 rounded-full items-center justify-center">
                                    <Ionicons name="close" size={22} color="#64748b" />
                                </TouchableOpacity>
                            </View>

                            <View className="items-center mb-10">
                                <View className="relative">
                                    <View className="p-1 rounded-full border-4 border-slate-50 dark:border-slate-800">
                                        <Image
                                            source={{ uri: editAvatar || 'https://via.placeholder.com/150' }}
                                            className="h-32 w-32 rounded-full"
                                        />
                                    </View>
                                    <TouchableOpacity
                                        className="absolute bottom-1 right-1 bg-primary p-3 rounded-full border-4 border-white dark:border-slate-900 shadow-lg"
                                        onPress={pickImage}
                                    >
                                        <Ionicons name="camera" size={20} color="#ffffff" />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View className="space-y-4 mb-6 flex-col gap-2">
                                <CustomInput
                                    label="Nombre Completo"
                                    placeholder="Ej. Carlos Jiménez"
                                    value={editName}
                                    onChangeText={setEditName}
                                    icon="person-outline"
                                />

                                <CustomInput
                                    label="Departamento / Casa"
                                    placeholder="Ej. Torre A • Apartamento 502"
                                    value={editApartment}
                                    onChangeText={setEditApartment}
                                    icon="home-outline"
                                />

                                <CustomInput
                                    label="Correo Electrónico"
                                    placeholder="Ej. carlos@gmail.com"
                                    value={editEmail}
                                    onChangeText={setEditEmail}
                                    keyboardType="email-address"
                                    icon="mail-outline"
                                />

                                <CustomInput
                                    label="Teléfono"
                                    placeholder="Ej. +52 55 1234 5678"
                                    value={editPhone}
                                    onChangeText={setEditPhone}
                                    keyboardType="phone-pad"
                                    icon="call-outline"
                                />
                            </View>

                            <CustomButton
                                title="Guardar Cambios"
                                onPress={handleSaveProfile}
                            />

                            {Platform.OS === 'ios' && <View className="h-4" />}
                        </View>
                    </View>
                </KeyboardAvoidingWrapper>
            </Modal>

        </SafeAreaView>
    );
}
