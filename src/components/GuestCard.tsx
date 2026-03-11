import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInRight, Layout } from 'react-native-reanimated';

interface Guest {
    id: string;
    name: string;
    document: string;
    date: string;
    status: string;
}

interface GuestCardProps {
    guest: Guest;
    index: number;
    onMenuPress?: () => void;
    onQRPress?: () => void;
}

const GuestCard: React.FC<GuestCardProps> = ({ guest, index, onMenuPress, onQRPress }) => {
    const isActive = guest.status === 'Activo';

    return (
        <Animated.View
            entering={FadeInRight.delay(index * 100).springify()}
            layout={Layout.springify()}
            className="flex-row items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-sm mb-4 active:scale-[0.97] transition-all"
        >
            <View className="flex-row items-center flex-1">
                <View className={`h-16 w-16 rounded-2xl ${isActive ? 'bg-primary/10' : 'bg-slate-100 dark:bg-slate-800'} items-center justify-center mr-4`}>
                    <Ionicons
                        name={isActive ? "person" : "person-outline"}
                        size={28}
                        color={isActive ? "#137fec" : "#94a3b8"}
                    />
                </View>
                <View className="flex-1">
                    <Text className="text-slate-900 dark:text-white font-black text-lg tracking-tighter leading-tight">{guest.name}</Text>
                    <Text className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest mt-0.5">{guest.document}</Text>
                    <View className="flex-row items-center mt-2">
                        <View className="bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-lg flex-row items-center">
                            <Ionicons name="calendar-outline" size={10} color="#94a3b8" />
                            <Text className="text-slate-500 dark:text-slate-400 text-[9px] font-black uppercase tracking-tighter ml-1">{guest.date}</Text>
                        </View>
                    </View>
                </View>
            </View>

            <View className="items-end justify-between self-stretch py-1">
                <View className={`px-3 py-1 rounded-full ${isActive ? 'bg-emerald-500/10' : 'bg-slate-100 dark:bg-slate-800'}`}>
                    <Text className={`text-[8px] font-black uppercase tracking-widest ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                        {guest.status}
                    </Text>
                </View>

                <View className="flex-row items-center gap-2">
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={onQRPress}
                        className="size-11 items-center justify-center bg-primary rounded-2xl shadow-lg shadow-primary/30"
                    >
                        <Ionicons name="qr-code" size={18} color="#ffffff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={onMenuPress}
                        className="size-11 items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700"
                    >
                        <Ionicons name="ellipsis-horizontal" size={20} color="#94a3b8" />
                    </TouchableOpacity>
                </View>
            </View>
        </Animated.View>
    );
};

export default GuestCard;
