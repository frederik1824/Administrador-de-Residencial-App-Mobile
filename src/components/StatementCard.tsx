import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';

interface StatementCardProps {
    totalAmount: string;
    dueDateInfo: string;
    tagLabel: string;
    description: string;
    pendingSubtitle: string;
    onPayPress: () => void;
    onDownloadPress?: () => void;
    isDownloading?: boolean;
}

export function StatementCard({
    totalAmount,
    dueDateInfo,
    tagLabel,
    description,
    pendingSubtitle,
    onPayPress,
    onDownloadPress,
    isDownloading = false
}: StatementCardProps) {
    return (
        <View className="shadow-2xl shadow-blue-500/40 bg-transparent w-full">
            <View className="rounded-[32px] bg-[#137fec] overflow-hidden">
                <LinearGradient
                    colors={['#137fec', '#0055b3']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    className="w-full px-5 py-6"
                >
                    {/* Decorative Element contained within relative parent */}
                    <View className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
                        <Ionicons name="card-outline" size={180} color="#ffffff" />
                    </View>

                    <View className="flex-row justify-between items-start mb-4">
                        <View className="flex-1 pr-3">
                            <Text className="text-white/80 text-[10px] font-black uppercase tracking-[2px] mb-1">Estado de Cuenta</Text>
                            <Text className="text-white text-[28px] font-black tracking-tighter" numberOfLines={1} adjustsFontSizeToFit>{totalAmount}</Text>
                            <View className="flex-row gap-2 items-center">
                                {onDownloadPress && (
                                    <TouchableOpacity
                                        onPress={onDownloadPress}
                                        disabled={isDownloading}
                                        className="bg-white/10 rounded-2xl border border-white/20 h-12 w-12 items-center justify-center flex-shrink-0 active:scale-95 transition-all"
                                    >
                                        {isDownloading ? (
                                            <Ionicons name="hourglass-outline" size={20} color="#ffffff" className="animate-spin" />
                                        ) : (
                                            <Ionicons name="download-outline" size={22} color="#ffffff" />
                                        )}
                                    </TouchableOpacity>
                                )}
                                <View className="bg-white/10 rounded-2xl border border-white/20 h-12 w-12 items-center justify-center flex-shrink-0">
                                    <Ionicons name="receipt-outline" size={22} color="#ffffff" />
                                </View>
                            </View>
                        </View>

                        <View className="flex-row flex-wrap items-center gap-2 mb-5">
                            <View className="bg-black/10 px-3 py-1.5 rounded-full border border-white/10 flex-row items-center">
                                <Ionicons name="time-outline" size={14} color="#ffffff" />
                                <Text className="text-white text-xs font-bold ml-1">{dueDateInfo}</Text>
                            </View>
                            <View className="bg-red-500/90 px-3 py-1.5 rounded-full border border-red-400">
                                <Text className="text-[10px] font-black text-white uppercase tracking-widest">{tagLabel}</Text>
                            </View>
                        </View>

                        <View className="bg-white/10 rounded-[20px] p-4 flex-row justify-between items-center border border-white/10 backdrop-blur-md">
                            <View className="flex-1 pr-4">
                                <Text className="text-white/70 text-[10px] font-bold uppercase tracking-widest mb-1" numberOfLines={1}>{description}</Text>
                                <Text className="text-white text-[13px] font-black leading-tight" numberOfLines={2}>{pendingSubtitle}</Text>
                            </View>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={onPayPress}
                                className="bg-white px-5 py-3 rounded-xl items-center justify-center shadow-lg shadow-black/20"
                            >
                                <Text className="text-[#0055b3] text-sm font-black">Pagar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </LinearGradient>
            </View>
        </View>
    );
}
